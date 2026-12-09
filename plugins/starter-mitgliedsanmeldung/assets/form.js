/* Geburtsdatum: Alter anzeigen, Felder für Erziehungsberechtigte nur bei Minderjährigen einblenden, zu Fehlern springen. */
( function () {
	const form = document.querySelector( '.sma-form' );
	if ( ! form ) return;

	const dob = form.querySelector( '.sma-dob' );
	const day = dob && dob.querySelector( '[name$="[t]"]' );
	const month = dob && dob.querySelector( '[name$="[m]"]' );
	const year = dob && dob.querySelector( '[name$="[j]"]' );
	const ageOut = dob && dob.querySelector( '.sma-dob__age' );
	const minors = [ ...form.querySelectorAll( '.sma-minor' ) ];

	function birthDate() {
		if ( ! day ) return null;
		const d = parseInt( day.value, 10 );
		const m = parseInt( month.value, 10 );
		let y = parseInt( year.value, 10 );
		if ( ! d || ! m || ! y ) return null;
		if ( year.value.length === 2 ) y += y > new Date().getFullYear() % 100 ? 1900 : 2000;
		if ( y < 1900 ) return null;
		const date = new Date( y, m - 1, d );
		return date.getDate() === d && date.getMonth() === m - 1 ? date : null;
	}
	function age( d ) {
		const now = new Date();
		let a = now.getFullYear() - d.getFullYear();
		const m = now.getMonth() - d.getMonth();
		if ( m < 0 || ( m === 0 && now.getDate() < d.getDate() ) ) a--;
		return a;
	}

	function update() {
		const d = birthDate();
		const a = d ? age( d ) : null;
		const valid = a !== null && a >= 0 && a <= 120;
		if ( ageOut ) {
			const complete = day.value && month.value && year.value.length === 4;
			ageOut.textContent = valid ? ( a === 1 ? 'Alter: 1 Jahr' : 'Alter: ' + a + ' Jahre' ) + ( a < 18 ? ' · bitte unten eine erziehungsberechtigte Person angeben' : '' ) : complete ? 'Dieses Datum gibt es nicht. Bitte prüfen.' : '';
			ageOut.classList.toggle( 'is-warning', ! valid && !! complete );
		}
		const isMinor = valid && a < 18;
		minors.forEach( ( el ) => {
			el.hidden = ! isMinor && ! el.classList.contains( 'has-error' );
			const input = el.querySelector( 'input' );
			if ( input ) input.required = isMinor;
		} );
	}

	if ( dob ) {
		// Tag: nach zwei Ziffern weiter zum Monat
		day.addEventListener( 'input', () => {
			day.value = day.value.replace( /\D/g, '' );
			if ( day.value.length === 2 ) month.focus();
		} );
		year.addEventListener( 'input', () => ( year.value = year.value.replace( /\D/g, '' ) ) );
		[ day, month, year ].forEach( ( el ) => {
			el.addEventListener( 'input', update );
			el.addEventListener( 'change', update );
		} );
		update();
	}

	const errors = document.querySelector( '.sma-errors' );
	if ( errors ) errors.focus();
	const success = document.querySelector( '.sma-success' );
	if ( success ) success.focus();
} )();
