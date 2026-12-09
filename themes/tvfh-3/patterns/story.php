<?php
/**
 * Title: Scroll-Story – Ein Verein, viele Wege
 * Slug: tvfh/story
 * Categories: starter-pages
 * Description: Links bleibt ein Bild stehen und wechselt, rechts scrollen die Gruppen vorbei. Bilder und Texte frei austauschbar; Reihenfolge der Bilder = Reihenfolge der Abschnitte.
 */

$tvfh_steps = array(
	array( 'kinder', 'Kinder', 'Purzelbaum, Trampolin und Bewegungslandschaften: Hier lernen die Kleinen spielerisch, was ihr Körper alles kann.', '/angebot-programm/kinder/' ),
	array( 'jugend', 'Jugend', 'Saltos, Handstand und Parkour-Elemente mit Freund:innen. Für alle, die mehr wollen als Schulturnen.', '/angebot-programm/jugend/' ),
	array( 'erwachsene', 'Erwachsene', 'Ringe, Reck und funktionelles Training nach Feierabend. Ob Wiedereinstieg oder Studium nebenbei: Du bist willkommen.', '/angebot-programm/erwachsene/' ),
	array( 'senioren', 'Senioren', 'Fit und beweglich bleiben in guter Gesellschaft, mit Übungen, die Spaß machen und guttun.', '/angebot-programm/senioren/' ),
	array( 'leistung', 'Leistungszentrum', 'Für Talente, die sich im Wettkampf messen wollen, mit gezieltem Training und erfahrenen Trainer:innen.', '/unser-verein/vereinsstaette/#leistungszentrum' ),
);
?>
<!-- wp:group {"align":"full","className":"tvfh-section tvfh-story","layout":{"type":"constrained","contentSize":"1360px"}} -->
<div class="wp-block-group alignfull tvfh-section tvfh-story"><!-- wp:paragraph {"className":"is-style-eyebrow"} -->
<p class="is-style-eyebrow">Angebot &amp; Programm</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"fontSize":"display"} -->
<h2 class="wp-block-heading has-display-font-size">Ein Verein. <em>Viele</em> Wege.</h2>
<!-- /wp:heading -->

<!-- wp:columns {"className":"tvfh-story__cols","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|60"}}}} -->
<div class="wp-block-columns tvfh-story__cols"><!-- wp:column {"width":"50%","className":"tvfh-story__mediacol"} -->
<div class="wp-block-column tvfh-story__mediacol" style="flex-basis:50%"><!-- wp:group {"className":"tvfh-story__media","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-story__media"><?php foreach ( $tvfh_steps as $tvfh_s ) : ?><!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( tvfh_img( $tvfh_s[0], 1400 ) ); ?>" alt="<?php echo esc_attr( $tvfh_s[1] ); ?> (Beispielfoto)"/></figure>
<!-- /wp:image -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"50%","className":"tvfh-story__steps"} -->
<div class="wp-block-column tvfh-story__steps" style="flex-basis:50%"><?php foreach ( $tvfh_steps as $tvfh_i => $tvfh_s ) : ?><!-- wp:group {"className":"tvfh-story__step","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-story__step"><!-- wp:paragraph {"className":"tvfh-story__num"} -->
<p class="tvfh-story__num"><?php echo esc_html( sprintf( '%02d', $tvfh_i + 1 ) ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3,"fontSize":"xx-large"} -->
<h3 class="wp-block-heading has-xx-large-font-size"><?php echo esc_html( $tvfh_s[1] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size"><?php echo esc_html( $tvfh_s[2] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"tvfh-more"} -->
<p class="tvfh-more"><a href="<?php echo esc_url( $tvfh_s[3] ); ?>">Mehr zu <?php echo esc_html( $tvfh_s[1] ); ?></a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
