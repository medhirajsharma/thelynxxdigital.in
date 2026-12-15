// Contact forms: validate the inputs, then open WhatsApp with the details pre-filled.
(function () {
    var WHATSAPP_NUMBER = '919821428168';

    function nameError(value) {
        if (!value) return 'Please enter your name.';
        if (value.length < 2) return 'Name must have at least 2 letters.';
        // Letters of any language (with their vowel signs), spaces, dot, apostrophe, hyphen
        if (!/^[\p{L}\p{M} .'’-]+$/u.test(value) || !/\p{L}/u.test(value)) return 'Name can contain letters only.';
        return '';
    }

    // Returns the number as +<country code><number>, or '' if it is not valid.
    function normaliseMobile(value) {
        var digits = value.replace(/\D/g, '');
        var international = /^\s*\+/.test(value);
        if (international && digits.indexOf('91') !== 0) {
            return /^[1-9]\d{7,14}$/.test(digits) ? '+' + digits : '';
        }
        if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
        else if (!international && digits.length === 11 && digits[0] === '0') digits = digits.slice(1);
        // Indian mobiles: 10 digits starting 6-9, and not one digit repeated
        return /^[6-9]\d{9}$/.test(digits) && !/^(\d)\1{9}$/.test(digits) ? '+91' + digits : '';
    }

    function mobileError(value) {
        if (!value) return 'Please enter your mobile number.';
        return normaliseMobile(value) ? '' : 'Enter a valid 10-digit mobile number.';
    }

    document.querySelectorAll('.js-whatsapp-form').forEach(function (form, formIndex) {
        var fields = [
            { input: form.elements['name'], check: nameError },
            { input: form.elements['mobile'], check: mobileError }
        ];
        var status = document.createElement('p');
        status.className = 'form-status';
        status.setAttribute('role', 'status');
        form.appendChild(status);
        form.noValidate = true; // our own messages replace the browser's pop-ups

        fields.forEach(function (field) {
            var error = document.createElement('div');
            error.className = 'field-error';
            error.id = 'form' + formIndex + '-' + field.input.name + '-error';
            field.input.setAttribute('aria-describedby', error.id);
            field.input.after(error);

            field.validate = function () {
                var message = field.check(field.input.value.trim());
                error.textContent = message;
                field.input.classList.toggle('is-invalid', !!message);
                field.input.setAttribute('aria-invalid', String(!!message));
                return !message;
            };
            // No check on blur: an error appearing then would move the button away mid-tap
            field.input.addEventListener('input', function () {
                status.textContent = '';
                if (field.input.name === 'mobile') {
                    var clean = field.input.value.replace(/[^\d+ -]/g, '');
                    if (clean !== field.input.value) field.input.value = clean;
                }
                // Once an error is showing, clear it as soon as it is fixed
                if (field.input.classList.contains('is-invalid')) field.validate();
            });
        });

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var invalid = fields.filter(function (field) { return !field.validate(); });
            if (invalid.length) {
                invalid[0].input.focus();
                return;
            }
            var text = "Hello Lynxx Digital, I'd like to connect." +
                '\nName: ' + fields[0].input.value.trim().replace(/\s+/g, ' ') +
                '\nMobile: ' + normaliseMobile(fields[1].input.value.trim());
            var url = 'https://api.whatsapp.com/send/?phone=' + WHATSAPP_NUMBER + '&text=' + encodeURIComponent(text);
            // Fall back to the same tab if the browser blocks the new one.
            var tab = window.open(url, '_blank');
            if (!tab) {
                window.location.href = url;
                return;
            }
            tab.opener = null;
            form.reset();
            status.textContent = 'WhatsApp is opening. Please press Send there to share your details.';
        });
    });
})();
