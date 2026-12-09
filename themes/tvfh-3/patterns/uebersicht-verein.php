<?php
/**
 * Title: Unser Verein – Übersicht
 * Slug: tvfh/uebersicht-verein
 * Categories: starter-pages
 */
?>
<!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Der Friesen Hötting TurnVerein verbindet Tradition und moderne Bewegungsangebote. Hier erfährst du, woher wir kommen, wofür wir stehen und wer hinter dem Verein steckt.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","className":"tvfh-cards","layout":{"type":"grid","minimumColumnWidth":"16rem"}} -->
<div class="wp-block-group alignwide tvfh-cards"><?php
echo tvfh_card( 'damals', 'Vereinsgeschichte', 'Von der Gründung bis heute: damals und heute im Vergleich.', '/unser-verein/vereinsgeschichte/' ); // phpcs:ignore
echo tvfh_card( 'jugend', 'Leitbild', 'Wofür wir stehen und was uns wichtig ist.', '/unser-verein/leitbild/' ); // phpcs:ignore
echo tvfh_card( 'erwachsene', 'Unser Team', 'Vorstand und Trainer:innen stellen sich vor.', '/unser-verein/unser-team/' ); // phpcs:ignore
echo tvfh_card( 'ringe', 'Vereinsstätte', 'Vereinshaus und Leistungszentrum: wo wir turnen und trainieren.', '/unser-verein/vereinsstaette/' ); // phpcs:ignore
?></div>
<!-- /wp:group -->
