// Shows the loader from the first paint, but only on pages that wait for a session.
if (/\/(dashboard|admin|login|auth)(\/|$)/.test(location.pathname)) document.documentElement.dataset.boot = 'on';
