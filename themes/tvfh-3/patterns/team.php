<?php
/**
 * Title: Unser Team
 * Slug: tvfh/team
 * Categories: starter-pages
 * Description: Personen als Karten. Initialen durch ein Portraitfoto ersetzen: Bildblock einfügen oder Gruppe duplizieren.
 */

$tvfh_groups = array(
	'Vorstand'      => array( array( 'Vorname Nachname', 'Obfrau / Obmann' ), array( 'Vorname Nachname', 'Stellvertretung' ), array( 'Vorname Nachname', 'Kassier:in' ), array( 'Vorname Nachname', 'Schriftführer:in' ) ),
	'Trainer:innen' => array( array( 'Vorname Nachname', 'Kinderturnen' ), array( 'Vorname Nachname', 'Jugend und Geräteturnen' ), array( 'Vorname Nachname', 'Erwachsene' ), array( 'Vorname Nachname', 'Senioren' ) ),
);
?>
<!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Hinter jeder Turnstunde stehen Menschen, die ihre Freizeit dem Verein schenken. Das sind sie.</p>
<!-- /wp:paragraph -->

<?php foreach ( $tvfh_groups as $tvfh_title => $tvfh_people ) : ?><!-- wp:heading {"style":{"spacing":{"margin":{"top":"var:preset|spacing|50"}}}} -->
<h2 class="wp-block-heading" style="margin-top:var(--wp--preset--spacing--50)"><?php echo esc_html( $tvfh_title ); ?></h2>
<!-- /wp:heading -->

<!-- wp:group {"align":"wide","className":"tvfh-team","layout":{"type":"grid","minimumColumnWidth":"14rem"}} -->
<div class="wp-block-group alignwide tvfh-team"><?php foreach ( $tvfh_people as $tvfh_p ) : ?><!-- wp:group {"className":"tvfh-person starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-person starter-reveal"><!-- wp:paragraph {"className":"tvfh-person__initials"} -->
<p class="tvfh-person__initials">VN</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3,"fontSize":"large"} -->
<h3 class="wp-block-heading has-large-font-size"><?php echo esc_html( $tvfh_p[0] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"textColor":"muted"} -->
<p class="has-muted-color has-text-color"><?php echo esc_html( $tvfh_p[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group -->

<?php endforeach; ?>
