<?php
/**
 * Title: Angebot & Programm – Übersicht
 * Slug: tvfh/angebote
 * Categories: starter-pages
 */
?>
<!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Vom Eltern-Kind-Turnen bis zum Leistungszentrum: Such dir aus, was zu dir passt, und komm zum Schnuppern vorbei.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","className":"tvfh-cards","layout":{"type":"grid","minimumColumnWidth":"18rem"}} -->
<div class="wp-block-group alignwide tvfh-cards"><?php
echo tvfh_card( 'kinder', 'Kinder', 'Spielerisch turnen, springen und balancieren.', '/angebot-programm/kinder/' ); // phpcs:ignore
echo tvfh_card( 'jugend', 'Jugend', 'Geräteturnen, Saltos und Akrobatik mit Freund:innen.', '/angebot-programm/jugend/' ); // phpcs:ignore
echo tvfh_card( 'erwachsene', 'Erwachsene', 'Ringe, Reck und Fitness nach Feierabend.', '/angebot-programm/erwachsene/' ); // phpcs:ignore
echo tvfh_card( 'senioren', 'Senioren', 'Fit und beweglich bleiben in guter Gesellschaft.', '/angebot-programm/senioren/' ); // phpcs:ignore
echo tvfh_card( 'leistung', 'Leistungszentrum', 'Gezieltes Training für Wettkampf-Talente.', '/unser-verein/vereinsstaette/#leistungszentrum' ); // phpcs:ignore
echo tvfh_card( 'berge', 'Ausflüge', 'Wandern, Turnfeste und Trainingslager.', '/angebot-programm/ausfluege/' ); // phpcs:ignore
echo tvfh_card( 'halle', 'Jahresprogramm', 'Alle Termine des Vereinsjahres auf einen Blick.', '/angebot-programm/jahresprogramm/' ); // phpcs:ignore
?></div>
<!-- /wp:group -->
