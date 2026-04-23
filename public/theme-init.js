try {
  var t = localStorage.getItem('theme');
  if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  var c = localStorage.getItem('colorblind');
  if (c === 'true') document.documentElement.setAttribute('data-colorblind', 'true');
} catch (e) {}
