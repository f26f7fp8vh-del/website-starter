<?php
/**
 * Title: Unser Verein – Übersicht
 * Slug: tvfh/uebersicht-verein
 * Categories: starter-pages
 */
$tvfh_links = array(
	array( 'Vereinsgeschichte', '/unser-verein/vereinsgeschichte/', 'Von der Gründung bis heute: unsere Chronik.' ),
	array( 'Leitbild', '/unser-verein/leitbild/', 'Wofür wir stehen und was uns wichtig ist.' ),
	array( 'Unser Team', '/unser-verein/unser-team/', 'Vorstand und Trainer:innen stellen sich vor.' ),
	array( 'Vereinshaus', '/unser-verein/vereinshaus/', 'Unser Zuhause in Hötting, auch zum Mieten.' ),
);
?>
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Der Friesen Hötting TurnVerein verbindet Tradition und moderne Bewegungsangebote. Hier erfährst du, woher wir kommen, wofür wir stehen und wer hinter dem Verein steckt.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30","margin":{"top":"var:preset|spacing|40"}}},"layout":{"type":"grid","minimumColumnWidth":"15rem"}} -->
<div class="wp-block-group" style="margin-top:var(--wp--preset--spacing--40)"><?php foreach ( $tvfh_links as $tvfh_link ) : ?><!-- wp:group {"className":"is-style-ticket starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-ticket starter-reveal"><!-- wp:heading {"level":3,"fontSize":"x-large"} -->
<h3 class="wp-block-heading has-x-large-font-size"><a href="<?php echo esc_attr( $tvfh_link[1] ); ?>"><?php echo esc_html( $tvfh_link[0] ); ?></a></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"textColor":"muted"} -->
<p class="has-muted-color has-text-color"><?php echo esc_html( $tvfh_link[2] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
