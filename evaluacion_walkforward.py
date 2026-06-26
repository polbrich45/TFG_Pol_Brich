#!/usr/bin/env python
"""
evaluacion_walkforward.py
─────────────────────────
Avaluació walk-forward del model FantasIA.

Tasca: classificació binària → alinear o no un jugador.
  Etiqueta real : puntuació >= PUNT_THRESHOLD (4 pts per defecte)
  Predicció     : estadística (q1-q0) >= MODEL_THRESHOLD (0 per defecte)

Sortida → resultats_walkforward.csv  +  6 imatges PNG (una per gràfic)
"""

import sys
import warnings
warnings.filterwarnings('ignore')
from pathlib import Path

# ── Rutes ────────────────────────────────────────────────────────────────────
BASE_DIR  = Path(__file__).resolve().parent
MYAPP_DIR = BASE_DIR / 'myapp'
sys.path.insert(0, str(MYAPP_DIR))

import numpy as np
import pandas as pd
import tensorflow as tf
from keras.models import load_model
from tensorflow.keras import layers
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, roc_curve, precision_recall_curve,
    confusion_matrix, ConfusionMatrixDisplay, average_precision_score,
)

from laliga_preprocess import (
    cargar_datos_por_jugador,
    preparar_datos_secuenciales,
    procesar_datos_con_onehot_y_minmax,
)

# ═══════════════════════════════════════════════════════════════
#  PARÀMETRES
# ═══════════════════════════════════════════════════════════════
PUNT_THRESHOLD  = 4.0   # puntuació real >= X → "s'hauria d'alinear"
MODEL_THRESHOLD = 0.0   # estadística (q1-q0) >= X → "el model diu alinear"
ALPHA           = 0.5   # decaïment exponencial (igual que en entrenament)
# ═══════════════════════════════════════════════════════════════

# ── Carregar model ───────────────────────────────────────────────────────────
@tf.keras.utils.register_keras_serializable()
class DuelingLayer(layers.Layer):
    def call(self, inputs):
        value, advantage = inputs
        return value + (advantage - tf.reduce_mean(advantage, axis=1, keepdims=True))

MODEL_PATH = MYAPP_DIR / 'data' / 'checkpoint.keras'
print("Cargando modelo...")
model = load_model(str(MODEL_PATH), custom_objects={'DuelingLayer': DuelingLayer})

# ── Ajustar encoder/scaler amb les dades d'entrenament ───────────────────
HIST_FILES = [
     MYAPP_DIR / 'data' / '2022_2023.csv', MYAPP_DIR / 'data' / '2023_2024.csv'
]
print("Ajustando encoder/scaler sobre datos de entrenamiento...")
datos  = cargar_datos_por_jugador(HIST_FILES)
X_all, _ = preparar_datos_secuenciales(datos, weight_scheme='exponential')
_, encoder, scaler = procesar_datos_con_onehot_y_minmax(X_all)
print(f"  OK — dimensión de entrada del modelo: {model.input_shape}")

# ── Parser del CSV històric ──────────────────────────────────────────────────
# La data "Mes DD, YYYY" té una coma interna; índexs amb split(','):
#   parts[3]    → Posició
#   parts[5:35] → 30 variables numèriques
#   parts[37]   → Puntuació
#   parts[38]   → Estil d'equip
#   parts[42]   → Recompensa

def parse_historical_csv(filepath):
    """Retorna {nom: [llista de dicts per partit]}."""
    players      = {}
    current_name = None
    buf          = []

    def flush(name, buf):
        if name and buf:
            players.setdefault(name, []).extend(buf)

    with open(filepath, 'r', encoding='utf-8') as f:
        for raw in f:
            line = raw.strip()
            if not line:
                flush(current_name, buf)
                buf          = []
                current_name = None
                continue

            parts = line.split(',')
            if len(parts) < 43:
                continue

            name         = parts[0].strip()
            current_name = name
            try:
                x_num = np.array([float(v) for v in parts[5:35]], dtype=np.float32)
                punt  = float(parts[37])
                rew   = float(parts[42])
            except (ValueError, IndexError):
                continue

            buf.append({
                'position':   parts[3].strip(),
                'teamstyle':  parts[38].strip(),
                'x_num':      x_num,
                'puntuation': punt,
                'reward':     rew,
            })

    flush(current_name, buf)
    return players


# ── Inferència d'un partit ────────────────────────────────────────────────────
def predict_one(x_avg, position, teamstyle):
    """Retorna estadística = q[1]−q[0]."""
    cats = np.array([[
        c if c in encoder.categories_[i] else 'Unknown'
        for i, c in enumerate([position, teamstyle])
    ]])
    cat_enc    = encoder.transform(cats)
    num_scaled = scaler.transform(x_avg.reshape(1, -1))
    inp = np.hstack([cat_enc, num_scaled]).astype(np.float32)
    if np.isnan(inp).any():
        return np.nan
    q = model.predict(inp, verbose=0)
    return float(q[0][1] - q[0][0])


# ── Walk-forward per totes les temporades ────────────────────────────────────
records = []
for eval_file in HIST_FILES:
    print(f"\nParsing {eval_file.name}...")
    players = parse_historical_csv(eval_file)
    print(f"  {len(players)} jugadores — ejecutando walk-forward...")

    for player_name, matches in players.items():
        if len(matches) < 2:
            continue

        for t in range(1, len(matches)):
            prior = matches[:t]

            nums    = np.array([m['x_num'] for m in prior])
            weights = np.array([ALPHA**i for i in reversed(range(len(prior)))])
            weights /= weights.sum()
            x_avg   = np.average(nums, axis=0, weights=weights)

            stat = predict_one(x_avg, prior[-1]['position'], prior[-1]['teamstyle'])
            if np.isnan(stat):
                continue

            records.append({
                'jugador':    player_name,
                'temporada':  eval_file.stem,
                'n_prev':     t,
                'estadistica': stat,
                'puntuation':  matches[t]['puntuation'],
                'reward':      matches[t]['reward'],
            })

df = pd.DataFrame(records)
print(f"\n  Total: {len(df):,} predicciones · {df['jugador'].nunique()} jugadores")

if df.empty:
    print("ERROR: No se obtuvieron predicciones.")
    sys.exit(1)

# ── Guardar CSV ──────────────────────────────────────────────────────────────
out_csv = BASE_DIR / 'resultados_walkforward.csv'
df.to_csv(out_csv, index=False)
print(f"  CSV guardado → {out_csv.name}")

# ═══════════════════════════════════════════════════════════════
#  AVALUACIÓ BINÀRIA: Alinear o no?
# ═══════════════════════════════════════════════════════════════

scores = df['estadistica'].values
y_real = (df['puntuation'] >= PUNT_THRESHOLD).astype(int).values
y_pred = (scores >= MODEL_THRESHOLD).astype(int)

acc  = accuracy_score(y_real, y_pred)
prec = precision_score(y_real, y_pred, zero_division=0)
rec  = recall_score(y_real, y_pred, zero_division=0)
f1   = f1_score(y_real, y_pred, zero_division=0)
auc  = roc_auc_score(y_real, scores)
ap   = average_precision_score(y_real, scores)
cm   = confusion_matrix(y_real, y_pred)

pos_rate = y_real.mean()

# ── Llindar òptim que maximitza F1 ───────────────────────────────────────────
thresholds_scan = np.linspace(scores.min(), scores.max(), 300)
f1s_scan = [f1_score(y_real, (scores >= thr).astype(int), zero_division=0)
            for thr in thresholds_scan]
best_thr   = thresholds_scan[int(np.argmax(f1s_scan))]
best_f1    = max(f1s_scan)
y_pred_opt = (scores >= best_thr).astype(int)
acc_opt    = accuracy_score(y_real, y_pred_opt)
prec_opt   = precision_score(y_real, y_pred_opt, zero_division=0)
rec_opt    = recall_score(y_real, y_pred_opt, zero_division=0)
cm_opt     = confusion_matrix(y_real, y_pred_opt)

# ── Línia base: sempre "No alinear" ──────────────────────────────────────────
bl_acc = accuracy_score(y_real, np.zeros_like(y_real))

df['y_real']     = y_real
df['y_pred']     = y_pred
df['y_pred_opt'] = y_pred_opt

# ── Mostrar resultats ────────────────────────────────────────────────────────
sep = "=" * 66
print(f"\n{sep}")
print(f"   EVALUACIÓN  ─  Clasificación «Alinear Sí/No»")
print(f"   Umbral real   : puntuación >= {PUNT_THRESHOLD} pts  →  {pos_rate*100:.1f}% de partidos son 'Sí'")
print(f"   Umbral modelo : estadistica >= {MODEL_THRESHOLD}  (lógica del proyecto)")
print(sep)
print(f"   Partidos evaluados  : {len(df):,}")
print(f"   Jugadores           : {df['jugador'].nunique():,}")
print()
print(f"   {'Métrica':<28} {'Umbral=0 (proyecto)':<22} {'Óptimo F1'}")
print(f"   {'-'*62}")
print(f"   {'Accuracy':<28} {acc*100:.1f}%{'':<18} {acc_opt*100:.1f}%")
print(f"   {'Precision':<28} {prec*100:.1f}%{'':<18} {prec_opt*100:.1f}%")
print(f"   {'Recall':<28} {rec*100:.1f}%{'':<18} {rec_opt*100:.1f}%")
print(f"   {'F1-score':<28} {f1:.4f}{'':<17} {best_f1:.4f}  (umbral={best_thr:.2f})")
print()
print(f"   ROC-AUC             : {auc:.4f}")
print(f"   Average Precision   : {ap:.4f}")
print()
print(f"   Baseline (siempre 'No')  accuracy : {bl_acc*100:.1f}%")
print(f"   Ganancia sobre baseline  accuracy : {(acc - bl_acc)*100:+.1f}%")
print(sep)

pred_si = int((y_pred == 1).sum())
pred_no = int((y_pred == 0).sum())
real_si = int(y_real.sum())
real_no = int((y_real == 0).sum())
print(f"\n   Modelo dice 'Sí': {pred_si:,} ({pred_si/len(df)*100:.1f}%)  |  "
      f"Real 'Sí' (≥{PUNT_THRESHOLD}pts): {real_si:,} ({real_si/len(df)*100:.1f}%)")
print(f"   Modelo dice 'No': {pred_no:,} ({pred_no/len(df)*100:.1f}%)  |  "
      f"Real 'No':           {real_no:,} ({real_no/len(df)*100:.1f}%)")

print("\n   Accuracy y F1 por número de partidos previos:")
print(f"   {'Previos':>8} | {'Acc':>7} | {'F1':>7} | {'Muestras':>9}")
print(f"   {'-'*8}-+-{'-'*7}-+-{'-'*7}-+-{'-'*9}")
for t in sorted(df['n_prev'].unique())[:15]:
    sub = df[df['n_prev'] == t]
    yr  = sub['y_real'].values
    yp  = sub['y_pred'].values
    a   = accuracy_score(yr, yp)
    fv  = f1_score(yr, yp, zero_division=0)
    print(f"   {t:>8} | {a*100:>6.1f}% | {fv:>7.4f} | {len(sub):>9,}")

# ═══════════════════════════════════════════════════════════════
#  GRÀFICS (6 fitxers separats)
# ═══════════════════════════════════════════════════════════════

# ── 1. Distribució de puntuacions per classe ─────────────────────────────────
si_sc = scores[y_real == 1]
no_sc = scores[y_real == 0]
fig1, ax1 = plt.subplots(figsize=(8, 6))
ax1.hist(no_sc, bins=50, alpha=0.6, color='#e74c3c',
         label=f'No alinear (< {PUNT_THRESHOLD} pts)', density=True)
ax1.hist(si_sc, bins=50, alpha=0.6, color='#2ecc71',
         label=f'Alinear (≥ {PUNT_THRESHOLD} pts)', density=True)
ax1.axvline(MODEL_THRESHOLD, color='black', linewidth=1.5, linestyle='--',
            label=f'Llindar projecte = {MODEL_THRESHOLD}')
ax1.axvline(best_thr, color='orange', linewidth=1.5, linestyle='-',
            label=f'Òptim F1 = {best_thr:.1f}')
ax1.set_xlabel('Estadística del model  (q₁ − q₀)')
ax1.set_ylabel('Densitat')
ax1.set_title('Distribució de puntuacions per classe')
ax1.legend(fontsize=8)
ax1.grid(axis='y', alpha=0.3)
fig1.tight_layout()
fig1.savefig(str(BASE_DIR / 'evaluacion_walkforward_1_distribucion.png'), dpi=150, bbox_inches='tight')
plt.close(fig1)

# ── 2. Corba ROC ─────────────────────────────────────────────────────────────
fig2, ax2 = plt.subplots(figsize=(8, 6))
fpr, tpr, _ = roc_curve(y_real, scores)
ax2.plot(fpr, tpr, color='steelblue', linewidth=2, label=f'ROC (AUC = {auc:.3f})')
ax2.plot([0, 1], [0, 1], color='gray', linewidth=1, linestyle='--', label='Aleatori')
ax2.set_xlabel('Taxa de Falsos Positius')
ax2.set_ylabel('Taxa de Vertaders Positius')
ax2.set_title('Corba ROC')
ax2.legend(fontsize=9)
ax2.grid(alpha=0.3)
fig2.tight_layout()
fig2.savefig(str(BASE_DIR / 'evaluacion_walkforward_2_roc.png'), dpi=150, bbox_inches='tight')
plt.close(fig2)

# ── 3. Corba Precisió-Recall ─────────────────────────────────────────────────
fig3, ax3 = plt.subplots(figsize=(8, 6))
prec_c, rec_c, _ = precision_recall_curve(y_real, scores)
ax3.plot(rec_c, prec_c, color='darkorange', linewidth=2, label=f'PR (AP = {ap:.3f})')
ax3.axhline(pos_rate, color='gray', linewidth=1, linestyle='--',
            label=f'Línia base = {pos_rate:.2f}')
ax3.set_xlabel('Recall')
ax3.set_ylabel('Precisió')
ax3.set_title('Corba Precisió-Recall')
ax3.legend(fontsize=9)
ax3.grid(alpha=0.3)
fig3.tight_layout()
fig3.savefig(str(BASE_DIR / 'evaluacion_walkforward_3_precision_recall.png'), dpi=150, bbox_inches='tight')
plt.close(fig3)

# ── 4. F1 segons llindar del model ───────────────────────────────────────────
fig4, ax4 = plt.subplots(figsize=(8, 6))
ax4.plot(thresholds_scan, f1s_scan, color='purple', linewidth=2)
ax4.axvline(MODEL_THRESHOLD, color='black', linewidth=1.5, linestyle='--',
            label=f'Projecte = {MODEL_THRESHOLD}  (F1={f1:.3f})')
ax4.axvline(best_thr, color='orange', linewidth=1.5, linestyle='-',
            label=f'Òptim = {best_thr:.1f}  (F1={best_f1:.3f})')
ax4.set_xlabel('Llindar del model')
ax4.set_ylabel('F1-score')
ax4.set_title('F1 segons llindar de decisió')
ax4.legend(fontsize=8)
ax4.grid(alpha=0.3)
fig4.tight_layout()
fig4.savefig(str(BASE_DIR / 'evaluacion_walkforward_4_f1_vs_umbral.png'), dpi=150, bbox_inches='tight')
plt.close(fig4)

# ── 5. Matriu de confusió (llindar projecte) ─────────────────────────────────
fig5, ax5 = plt.subplots(figsize=(8, 6))
disp = ConfusionMatrixDisplay(confusion_matrix=cm,
                               display_labels=['No alinear', 'Alinear'])
disp.plot(ax=ax5, colorbar=False, cmap='Blues')
ax5.set_title(f'Matriu de Confusió  (llindar = {MODEL_THRESHOLD})\n'
              f'Acc = {acc*100:.1f}%  ·  F1 = {f1:.3f}')
ax5.set_xlabel('Predicció del model')
ax5.set_ylabel('Classe real')
fig5.tight_layout()
fig5.savefig(str(BASE_DIR / 'evaluacion_walkforward_5_matriz_confusion.png'), dpi=150, bbox_inches='tight')
plt.close(fig5)

# ── 6. Exactitud / F1 per partits previs ─────────────────────────────────────
fig6, ax6 = plt.subplots(figsize=(8, 6))
ts_l, accs_l, f1s_l = [], [], []
for t in sorted(df['n_prev'].unique()):
    sub = df[df['n_prev'] == t]
    if len(sub) < 10:
        continue
    yr = sub['y_real'].values
    yp = sub['y_pred'].values
    ts_l.append(t)
    accs_l.append(accuracy_score(yr, yp))
    f1s_l.append(f1_score(yr, yp, zero_division=0))

ax6.plot(ts_l, [a * 100 for a in accs_l], marker='o', color='steelblue',
         label='Exactitud (%)', markersize=4)
ax6r = ax6.twinx()
ax6r.plot(ts_l, f1s_l, marker='s', color='darkorange',
          label='F1-score', markersize=4)
ax6.set_xlabel('Partits previs disponibles')
ax6.set_ylabel('Exactitud (%)', color='steelblue')
ax6r.set_ylabel('F1-score', color='darkorange')
ax6.set_title('Millora amb més historial?')
ax6.grid(axis='y', alpha=0.3)
lines1, labels1 = ax6.get_legend_handles_labels()
lines2, labels2 = ax6r.get_legend_handles_labels()
ax6.legend(lines1 + lines2, labels1 + labels2, fontsize=8)
fig6.tight_layout()
fig6.savefig(str(BASE_DIR / 'evaluacion_walkforward_6_metricas_por_historial.png'), dpi=150, bbox_inches='tight')
plt.close(fig6)

print("\n  Gràfics guardats:")
print("   - evaluacion_walkforward_1_distribucion.png")
print("   - evaluacion_walkforward_2_roc.png")
print("   - evaluacion_walkforward_3_precision_recall.png")
print("   - evaluacion_walkforward_4_f1_vs_umbral.png")
print("   - evaluacion_walkforward_5_matriz_confusion.png")
print("   - evaluacion_walkforward_6_metricas_por_historial.png")
print("  Fet.\n")
