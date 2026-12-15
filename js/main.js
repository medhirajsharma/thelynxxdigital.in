// Contact forms: open WhatsApp with the visitor's details pre-filled.
document.querySelectorAll('.js-whatsapp-form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        var name = form.elements['name'].value.trim();
        var mobile = form.elements['mobile'].value.trim();
        var text = "Hello, I'd like to connect.\nName: " + name + '\nMobile: ' + mobile;
        var url = 'https://api.whatsapp.com/send/?phone=919821428168&text=' + encodeURIComponent(text);
        // Fall back to the same tab if the browser blocks the new one.
        var tab = window.open(url, '_blank');
        if (tab) { tab.opener = null; } else { window.location.href = url; }
    });
});
