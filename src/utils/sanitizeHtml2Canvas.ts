export function convertOklabToRgb(l: number, aLab: number, bLab: number, alpha: number = 1): string {
  if (isNaN(l)) l = 0;
  if (isNaN(aLab)) aLab = 0;
  if (isNaN(bLab)) bLab = 0;
  if (isNaN(alpha)) alpha = 1;

  const l_ = l + 0.3963377774 * aLab + 0.2158037573 * bLab;
  const m_ = l - 0.1055613458 * aLab - 0.0638541728 * bLab;
  const s_ = l - 0.0894841775 * aLab - 1.2914855480 * bLab;

  const lLinear = l_ * l_ * l_;
  const mLinear = m_ * m_ * m_;
  const sLinear = s_ * s_ * s_;

  const rLinear = +4.0767416621 * lLinear - 3.3077115913 * mLinear + 0.2309699292 * sLinear;
  const gLinear = -1.2684380046 * lLinear + 2.6097574011 * mLinear - 0.3413193965 * sLinear;
  const bLinear = -0.0041960863 * lLinear - 0.7034186147 * mLinear + 1.7076147010 * sLinear;

  const transfer = (val: number) => {
    if (isNaN(val)) return 0;
    if (val <= 0.0031308) return 12.92 * val;
    return 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
  };

  const r = Math.round(Math.max(0, Math.min(255, transfer(rLinear) * 255)));
  const g = Math.round(Math.max(0, Math.min(255, transfer(gLinear) * 255)));
  const b = Math.round(Math.max(0, Math.min(255, transfer(bLinear) * 255)));

  if (alpha < 1) {
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
}

export function convertOklchToRgb(l: number, c: number, h: number, alpha: number = 1): string {
  if (isNaN(h)) h = 0;
  if (isNaN(c)) c = 0;
  const hRad = (h * Math.PI) / 180;
  const aLab = c * Math.cos(hRad);
  const bLab = c * Math.sin(hRad);
  return convertOklabToRgb(l, aLab, bLab, alpha);
}

function parseNum(str: string | undefined): number {
  if (!str || str === 'none') return 0;
  const val = parseFloat(str);
  if (isNaN(val)) return 0;
  if (str.includes('%')) {
    return val / 100;
  }
  return val;
}

export function sanitizeCssString(cssString: string): string {
  if (!cssString || typeof cssString !== 'string') return cssString;

  let result = cssString;

  // 1. light-dark(val1, val2) -> val1
  let prev = '';
  while (result.includes('light-dark(') && result !== prev) {
    prev = result;
    result = result.replace(/light-dark\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/gi, '$1');
  }

  // 2. oklab(...)
  prev = '';
  while (result.includes('oklab(') && result !== prev) {
    prev = result;
    result = result.replace(/oklab\s*\(([^)]+)\)/gi, (_m, inner) => {
      const parts = inner.trim().split(/[\s,/]+/).filter(Boolean);
      if (parts.length < 3) return 'rgb(0,0,0)';
      const l = parseNum(parts[0]);
      const aLab = parseNum(parts[1]);
      const bLab = parseNum(parts[2]);
      let alpha = 1;
      if (parts.length >= 4) {
        alpha = parseNum(parts[3]);
        if (!parts[3].includes('%') && alpha > 1) alpha = 1;
      }
      return convertOklabToRgb(l, aLab, bLab, alpha);
    });
  }

  // 3. oklch(...)
  prev = '';
  while (result.includes('oklch(') && result !== prev) {
    prev = result;
    result = result.replace(/oklch\s*\(([^)]+)\)/gi, (_m, inner) => {
      const parts = inner.trim().split(/[\s,/]+/).filter(Boolean);
      if (parts.length < 3) return 'rgb(0,0,0)';
      const l = parseNum(parts[0]);
      const c = parseNum(parts[1]);
      const h = parseNum(parts[2]);
      let alpha = 1;
      if (parts.length >= 4) {
        alpha = parseNum(parts[3]);
        if (!parts[3].includes('%') && alpha > 1) alpha = 1;
      }
      return convertOklchToRgb(l, c, h, alpha);
    });
  }

  // 4. color(srgb ...) or color(display-p3 ...)
  prev = '';
  while (result.includes('color(') && result !== prev) {
    prev = result;
    result = result.replace(/color\s*\(([^)]+)\)/gi, (_m, inner) => {
      const parts = inner.trim().split(/[\s,/]+/).filter(Boolean);
      if (parts.length > 0 && /^[a-z0-9-]+$/i.test(parts[0])) {
        parts.shift();
      }
      if (parts.length < 3) return 'rgb(0,0,0)';

      let r = parseFloat(parts[0]);
      if (parts[0].includes('%')) r = (r / 100) * 255; else if (r <= 1) r = r * 255;

      let g = parseFloat(parts[1]);
      if (parts[1].includes('%')) g = (g / 100) * 255; else if (g <= 1) g = g * 255;

      let b = parseFloat(parts[2]);
      if (parts[2].includes('%')) b = (b / 100) * 255; else if (b <= 1) b = b * 255;

      let alpha = 1;
      if (parts.length >= 4) {
        alpha = parseNum(parts[3]);
      }

      r = Math.round(Math.max(0, Math.min(255, r)));
      g = Math.round(Math.max(0, Math.min(255, g)));
      b = Math.round(Math.max(0, Math.min(255, b)));

      if (alpha < 1) return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      return `rgb(${r}, ${g}, ${b})`;
    });
  }

  // 5. color-mix(...) fallback
  prev = '';
  while (result.includes('color-mix(') && result !== prev) {
    prev = result;
    result = result.replace(/color-mix\s*\([^)]+\)/gi, 'rgb(128, 128, 128)');
  }

  return result;
}

export function prepareDocForHtml2Canvas(clonedDoc: Document) {
  try {
    // 1. Sanitize all <style> elements in clonedDoc
    const styleElements = Array.from(clonedDoc.querySelectorAll('style'));
    styleElements.forEach((styleNode) => {
      if (styleNode.textContent && (
        styleNode.textContent.includes('okl') ||
        styleNode.textContent.includes('color(') ||
        styleNode.textContent.includes('light-dark') ||
        styleNode.textContent.includes('color-mix')
      )) {
        styleNode.textContent = sanitizeCssString(styleNode.textContent);
      }
    });

    // 2. Process all elements and convert computed non-RGB color values into explicit inline styles
    const colorProps = [
      'color',
      'background-color',
      'border-top-color',
      'border-right-color',
      'border-bottom-color',
      'border-left-color',
      'outline-color',
      'box-shadow',
      'text-shadow',
      'fill',
      'stroke'
    ];

    const allElements = Array.from(clonedDoc.querySelectorAll('*'));
    allElements.forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (!htmlEl || !htmlEl.style) return;

      const styleAttr = htmlEl.getAttribute?.('style');
      if (styleAttr && (
        styleAttr.includes('okl') ||
        styleAttr.includes('color(') ||
        styleAttr.includes('light-dark') ||
        styleAttr.includes('color-mix')
      )) {
        htmlEl.setAttribute('style', sanitizeCssString(styleAttr));
      }

      try {
        const win = clonedDoc.defaultView || window;
        const comp = win.getComputedStyle(htmlEl);
        if (comp) {
          colorProps.forEach((prop) => {
            const val = comp.getPropertyValue(prop);
            if (val && (
              val.includes('okl') ||
              val.includes('color(') ||
              val.includes('light-dark') ||
              val.includes('color-mix')
            )) {
              const sanitizedVal = sanitizeCssString(val);
              htmlEl.style.setProperty(prop, sanitizedVal, 'important');
            }
          });
        }
      } catch {
        // ignore
      }
    });
  } catch (err) {
    console.warn('Error sanitizing cloned doc for html2canvas:', err);
  }
}
