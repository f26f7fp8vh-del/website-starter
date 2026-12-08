<?php
/**
 * Title: Angebote – Tickets
 * Slug: tvfh/angebote-karten
 * Categories: starter-sections
 * Description: Alle Angebote als gestrichelte Tickets mit Nummer und Alters-Etikett.
 */
$tvfh_cards = array(
	array( 'ab 1 Jahr', 'Kinder', '/angebot-programm/kinder/', 'Eltern-Kind-Turnen, Kinderturnen und die ersten Rollen, Sprünge und Kletterpartien.' ),
	array( 'ab 10 Jahren', 'Jugend', '/angebot-programm/jugend/', 'Geräteturnen, Akrobatik und Wettkampf. Mit Spaß und gutem Training.' ),
	array( 'ab 18 Jahren', 'Erwachsene', '/angebot-programm/erwachsene/', 'Fitness, Gymnastik und Turnen als Ausgleich zum Alltag.' ),
	array( 'ab 60 Jahren', 'Senioren', '/angebot-programm/senioren/', 'Beweglich bleiben, Gleichgewicht trainieren, Gemeinschaft erleben.' ),
	array( 'Leistung', 'Leistungszentrum', '/angebot-programm/leistungszentrum/', 'Gezieltes Training für ambitionierte Turnerinnen und Turner.' ),
	array( 'Unterwegs', 'Ausflüge', '/angebot-programm/ausfluege/', 'Wanderungen, Turnfeste und Vereinsreisen.' ),
	array( 'Termine', 'Jahresprogramm', '/angebot-programm/jahresprogramm/', 'Feste, Wettkämpfe und Ferienzeiten im Überblick.' ),
);
?>
<!-- wp:group {"align":"full","style":{"spacing":{"padding":{"top":"var:preset|spacing|60","bottom":"var:preset|spacing|60","left":"var:preset|spacing|30","right":"var:preset|spacing|30"}}},"layout":{"type":"constrained","contentSize":"1320px"}} -->
<div class="wp-block-group alignfull" style="padding-top:var(--wp--preset--spacing--60);padding-right:var(--wp--preset--spacing--30);padding-bottom:var(--wp--preset--spacing--60);padding-left:var(--wp--preset--spacing--30)"><!-- wp:columns {"verticalAlignment":"bottom"} -->
<div class="wp-block-columns are-vertically-aligned-bottom"><!-- wp:column {"verticalAlignment":"bottom","width":"60%"} -->
<div class="wp-block-column is-vertically-aligned-bottom" style="flex-basis:60%"><!-- wp:heading {"className":"is-style-banner","fontSize":"display"} -->
<h2 class="wp-block-heading is-style-banner has-display-font-size">Angebot</h2>
<!-- /wp:heading --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"bottom","width":"40%"} -->
<div class="wp-block-column is-vertically-aligned-bottom" style="flex-basis:40%"><!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Für jedes Alter die passende Turnstunde. Die erste Schnupperstunde ist immer kostenlos.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30","margin":{"top":"var:preset|spacing|40"}}},"layout":{"type":"grid","minimumColumnWidth":"17rem"}} -->
<div class="wp-block-group" style="margin-top:var(--wp--preset--spacing--40)"><?php foreach ( $tvfh_cards as $tvfh_i => $tvfh_card ) : ?><!-- wp:group {"className":"is-style-ticket starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-ticket starter-reveal"><!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group"><!-- wp:paragraph {"className":"tvfh-num"} -->
<p class="tvfh-num"><?php echo (int) $tvfh_i + 1; ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><mark class="tvfh-tag"><?php echo esc_html( $tvfh_card[0] ); ?></mark></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:heading {"level":3,"style":{"spacing":{"margin":{"top":"var:preset|spacing|30"}}}} -->
<h3 class="wp-block-heading" style="margin-top:var(--wp--preset--spacing--30)"><a href="<?php echo esc_attr( $tvfh_card[2] ); ?>"><?php echo esc_html( $tvfh_card[1] ); ?></a></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"small"} -->
<p class="has-small-font-size"><?php echo esc_html( $tvfh_card[3] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?><!-- wp:group {"className":"tvfh-ink","layout":{"type":"flex","orientation":"vertical","justifyContent":"center","verticalAlignment":"center"}} -->
<div class="wp-block-group tvfh-ink"><!-- wp:image {"width":"210px","sizeSlug":"full"} -->
<figure class="wp-block-image size-full is-resized"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/handstand.svg' ) ); ?>" alt="Zeichnung: Kind im Handstand" style="width:210px"/></figure>
<!-- /wp:image --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
