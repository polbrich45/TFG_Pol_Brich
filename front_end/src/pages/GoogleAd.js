import { useEffect, useRef } from 'react';

const GoogleAd = () => {
  const adRef = useRef(null);

  useEffect(() => {
    const scriptId = 'adsbygoogle-script';

    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);

      script.onload = () => {
        if (window.adsbygoogle && adRef.current) {
          try {
            window.adsbygoogle.push({});
          } catch (e) {
            console.error('Adsbygoogle error:', e);
          }
        }
      };
    } else {
      if (window.adsbygoogle && adRef.current) {
        try {
          window.adsbygoogle.push({});
        } catch (e) {
          console.error('Adsbygoogle error:', e);
        }
      }
    }
  }, []);

  return (
    <div className="ad-container" ref={adRef}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', minHeight: '250px' }}
        data-ad-client="ca-pub-9159268895707528" 
        data-ad-slot="1234567890"               
        data-ad-format="auto"
        data-full-width-responsive="true"
      ></ins>
    </div>
  );
};

export default GoogleAd;
