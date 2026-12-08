<?php
/**
 * Title: Vereinsgeschichte – Damals & heute mit Zeitleiste
 * Slug: tvfh/geschichte
 * Categories: starter-pages
 */

$tvfh_steps = array(
	array( '[Jahr]', 'Die Gründung', 'Wer hat den Verein gegründet, und warum? Hier ist Platz für die Gründungsgeschichte.' ),
	array( '[Jahr]', 'Das erste Turnerheim', 'Wann und wie der Verein sein eigenes Zuhause in Hötting bekommen hat.' ),
	array( '[Jahr]', 'Schwere Zeiten, neuer Anfang', 'Ein Kapitel über einen besonderen Wendepunkt in der Vereinsgeschichte.' ),
	array( '[Jahr]', 'Erfolge und Turnfeste', 'Meisterschaften, Feste und Persönlichkeiten, über die man in Hötting heute noch redet.' ),
	array( 'Heute', 'Turnen ist mehr', 'Ein lebendiger Verein für alle Generationen, verwurzelt in Hötting und offen für alle.' ),
);
?>
<!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Generationen von Hötting in Bewegung. Hier erzählen wir, wie alles begann und wie aus einer Idee ein lebendiger Verein wurde.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","className":"tvfh-compare","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide tvfh-compare"><!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( tvfh_img( 'damals', 2000 ) ); ?>" alt="Turnstunde früher (Beispielfoto)"/></figure>
<!-- /wp:image -->

<!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( tvfh_img( 'heute', 2000 ) ); ?>" alt="Turnstunde heute (Beispielfoto)"/></figure>
<!-- /wp:image --></div>
<!-- /wp:group -->

<!-- wp:heading {"style":{"spacing":{"margin":{"top":"var:preset|spacing|60"}}}} -->
<h2 class="wp-block-heading" style="margin-top:var(--wp--preset--spacing--60)">Unsere <em>Chronik</em></h2>
<!-- /wp:heading -->

<!-- wp:group {"className":"tvfh-timeline","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-timeline"><?php foreach ( $tvfh_steps as $tvfh_s ) : ?><!-- wp:group {"className":"tvfh-timeline__item starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-timeline__item starter-reveal"><!-- wp:paragraph {"className":"tvfh-timeline__year"} -->
<p class="tvfh-timeline__year"><?php echo esc_html( $tvfh_s[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $tvfh_s[1] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $tvfh_s[2] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group -->
