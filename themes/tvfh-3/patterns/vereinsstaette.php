<?php
/**
 * Title: Vereinsstätte – Vereinshaus und Leistungszentrum mit Karten
 * Slug: tvfh/vereinsstaette
 * Categories: starter-pages
 * Description: Zwei Orte mit Text, Bild und Karte. Karte: einfach die Adresse im grauen Kasten ändern. Website des Vereinshauses: den Link im Kasten "Website" ändern.
 */

$tvfh_places = array(
	array(
		'id'      => 'vereinshaus',
		'title'   => 'Vereinshaus',
		'script'  => 'unser Zuhause',
		'img'     => 'ringe',
		'lead'    => 'Mitten in Hötting: Hier turnen unsere Gruppen, hier treffen wir uns und hier feiern wir unsere Feste.',
		'text'    => 'Beschreibung des Vereinshauses: Halle, Geräte, Räume und Geschichte des Hauses. Das Vereinshaus kann auch für Feiern und Veranstaltungen gemietet werden.',
		'address' => 'Schulgasse 3a, 6020 Innsbruck',
		'facts'   => array( 'Adresse' => 'Schulgasse 3a, 6020 Innsbruck', 'Ausstattung' => '[Halle, Geräte, Räume]', 'Vermietung' => '[Ansprechperson, Kontakt]' ),
	),
	array(
		'id'      => 'leistungszentrum',
		'title'   => 'Leistungszentrum',
		'script'  => 'hier wird trainiert',
		'img'     => 'leistung',
		'lead'    => 'Für Talente, die sich im Wettkampf messen wollen: gezieltes Training mit erfahrenen Trainer:innen.',
		'text'    => 'Beschreibung des Leistungszentrums: Trainingszeiten, Geräte, Wettkämpfe und wie man aufgenommen wird.',
		'address' => '[Adresse des Leistungszentrums], 6020 Innsbruck',
		'facts'   => array( 'Adresse' => '[Adresse des Leistungszentrums]', 'Training' => '[Tage und Uhrzeiten]', 'Kontakt' => '[Ansprechperson]' ),
	),
);
?>
<!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Hier turnen, trainieren und feiern wir: in unserem Vereinshaus in Hötting und im Leistungszentrum.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"className":"tvfh-jump"} -->
<div class="wp-block-buttons tvfh-jump"><!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#vereinshaus">Vereinshaus</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#leistungszentrum">Leistungszentrum</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->

<?php foreach ( $tvfh_places as $tvfh_p ) : ?><!-- wp:group {"anchor":"<?php echo esc_attr( $tvfh_p['id'] ); ?>","align":"wide","className":"tvfh-place","layout":{"type":"default"}} -->
<div id="<?php echo esc_attr( $tvfh_p['id'] ); ?>" class="wp-block-group alignwide tvfh-place"><!-- wp:columns {"verticalAlignment":"center","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|60"}}}} -->
<div class="wp-block-columns are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"50%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:50%"><!-- wp:paragraph {"className":"is-style-script"} -->
<p class="is-style-script"><?php echo esc_html( $tvfh_p['script'] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"fontSize":"xx-large"} -->
<h2 class="wp-block-heading has-xx-large-font-size"><?php echo esc_html( $tvfh_p['title'] ); ?></h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size"><?php echo esc_html( $tvfh_p['lead'] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $tvfh_p['text'] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"50%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:50%"><!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"is-style-rounded"} -->
<figure class="wp-block-image size-large is-style-rounded"><img src="<?php echo esc_url( tvfh_img( $tvfh_p['img'], 1400 ) ); ?>" alt="<?php echo esc_attr( $tvfh_p['title'] ); ?> (Beispielfoto)"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:columns {"className":"tvfh-place__where","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|30"}}}} -->
<div class="wp-block-columns tvfh-place__where"><!-- wp:column {"width":"64%"} -->
<div class="wp-block-column" style="flex-basis:64%"><!-- wp:group {"className":"tvfh-map","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-map"><!-- wp:paragraph {"className":"tvfh-map__address"} -->
<p class="tvfh-map__address"><?php echo esc_html( $tvfh_p['address'] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"36%"} -->
<div class="wp-block-column" style="flex-basis:36%"><!-- wp:group {"className":"is-style-soft tvfh-facts","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-soft tvfh-facts"><?php foreach ( $tvfh_p['facts'] as $tvfh_k => $tvfh_v ) : ?><!-- wp:paragraph -->
<p><strong><?php echo esc_html( $tvfh_k ); ?></strong><br><?php echo esc_html( $tvfh_v ); ?></p>
<!-- /wp:paragraph -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<?php if ( 'vereinshaus' === $tvfh_p['id'] ) : ?><!-- wp:heading {"level":3,"style":{"spacing":{"margin":{"top":"var:preset|spacing|50"}}}} -->
<h3 class="wp-block-heading" style="margin-top:var(--wp--preset--spacing--50)">Die Website des <em>Vereinshauses</em></h3>
<!-- /wp:heading -->

<!-- wp:group {"className":"tvfh-embed","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-embed"><!-- wp:paragraph -->
<p><a href="#website-eintragen">Website des Vereinshauses</a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endif; ?></div>
<!-- /wp:group -->

<?php endforeach; ?>
