<?php
/**
 * Title: Ausflüge
 * Slug: tvfh/ausfluege
 * Categories: starter-pages
 */
?>
<!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Gemeinsam unterwegs sein gehört zum Vereinsleben. Hier findest du unsere regelmäßigen Ausflüge und Reisen.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","className":"tvfh-cards","layout":{"type":"grid","minimumColumnWidth":"18rem"}} -->
<div class="wp-block-group alignwide tvfh-cards"><?php
echo tvfh_card( 'berge', 'Vereinswanderung', 'Jedes Jahr im Herbst geht es gemeinsam in die Berge rund um Innsbruck.', '/angebot-programm/jahresprogramm/' ); // phpcs:ignore
echo tvfh_card( 'stadt', 'Turnfeste', 'Wir besuchen Landes- und Bundesturnfeste und messen uns mit anderen Vereinen.', '/angebot-programm/jahresprogramm/' ); // phpcs:ignore
echo tvfh_card( 'leistung', 'Trainingslager', 'Für Jugend und Leistungszentrum: intensive Trainingstage mit viel Spaß.', '/angebot-programm/jahresprogramm/' ); // phpcs:ignore
?></div>
<!-- /wp:group -->
