<?php
/**
 * Title: Angebote – 3D-Karten
 * Slug: tvfh/angebote-karten
 * Categories: starter-sections
 * Description: Karten zu allen Angeboten, die sich beim Darüberfahren in 3D neigen.
 */
$tvfh_cards = array(
	array( 'Ab 1 Jahr', 'Kinder', '/angebot-programm/kinder/', 'Eltern-Kind-Turnen, Kinderturnen und erste Schritte am Gerät.' ),
	array( 'Ab 10 Jahren', 'Jugend', '/angebot-programm/jugend/', 'Geräteturnen, Akrobatik und Wettkampfvorbereitung.' ),
	array( 'Ab 18 Jahren', 'Erwachsene', '/angebot-programm/erwachsene/', 'Fitness, Gymnastik und Turnen als Ausgleich zum Alltag.' ),
	array( 'Ab 60 Jahren', 'Senioren', '/angebot-programm/senioren/', 'Beweglich bleiben, Gleichgewicht trainieren und Gemeinschaft erleben.' ),
	array( 'Leistung', 'Leistungszentrum', '/angebot-programm/leistungszentrum/', 'Gezieltes Training für ambitionierte Turner:innen.' ),
	array( 'Gemeinsam unterwegs', 'Ausflüge', '/angebot-programm/ausfluege/', 'Wanderungen, Turnfeste und Vereinsreisen.' ),
	array( 'Termine', 'Jahresprogramm', '/angebot-programm/jahresprogramm/', 'Alle Feste, Wettkämpfe und Ferienzeiten im Überblick.' ),
);
?>
<!-- wp:group {"align":"full","style":{"spacing":{"padding":{"top":"var:preset|spacing|60","bottom":"var:preset|spacing|60"}}},"layout":{"type":"constrained","contentSize":"1240px"}} -->
<div class="wp-block-group alignfull" style="padding-top:var(--wp--preset--spacing--60);padding-bottom:var(--wp--preset--spacing--60)"><!-- wp:paragraph {"className":"is-style-eyebrow"} -->
<p class="is-style-eyebrow">Angebot &amp; Programm</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Für jedes Alter die passende Turnstunde</h2>
<!-- /wp:heading -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30","margin":{"top":"var:preset|spacing|40"}}},"layout":{"type":"grid","minimumColumnWidth":"17rem"}} -->
<div class="wp-block-group" style="margin-top:var(--wp--preset--spacing--40)"><?php foreach ( $tvfh_cards as $tvfh_card ) : ?><!-- wp:group {"className":"is-style-tilt starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-tilt starter-reveal"><!-- wp:paragraph {"className":"is-style-eyebrow"} -->
<p class="is-style-eyebrow"><?php echo esc_html( $tvfh_card[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3,"fontSize":"x-large"} -->
<h3 class="wp-block-heading has-x-large-font-size"><a href="<?php echo esc_attr( $tvfh_card[2] ); ?>"><?php echo esc_html( $tvfh_card[1] ); ?></a></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"textColor":"muted"} -->
<p class="has-muted-color has-text-color"><?php echo esc_html( $tvfh_card[3] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
