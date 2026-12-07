/* Blendet das Feld für Erziehungsberechtigte nur bei Minderjährigen ein und springt zu Fehlern. */
( function () {
	const form = document.querySelector( '.sma-form' );
	if ( ! form ) return;

	const birth = form.querySelector( '#sma-geburtsdatum' );
	const minor = form.querySelector( '.sma-minor' );
	const minorInput = minor && minor.querySelector( 'input' );

	function age( value ) {
		const d = new Date( value + 'T00:00:00' );
		if ( isNaN( d ) ) return null;
		const now = new Date();
		let a = now.getFullYear() - d.getFullYear();
		const m = now.getMonth() - d.getMonth();
		if ( m < 0 || ( m === 0 && now.getDate() < d.getDate() ) ) a--;
		return a;
	}

	function update() {
		if ( ! birth || ! minor ) return;
		const a = age( birth.value );
		const isMinor = a !== null && a < 18;
		minor.hidden = ! isMinor && ! minor.classList.contains( 'has-error' );
		if ( minorInput ) minorInput.required = isMinor;
	}
	if ( birth ) {
		birth.addEventListener( 'change', update );
		update();
	}

	const errors = document.querySelector( '.sma-errors' );
	if ( errors ) errors.focus();
	const success = document.querySelector( '.sma-success' );
	if ( success ) success.focus();
} )();
