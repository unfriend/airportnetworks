"""The colours of the brain's skin, one rule for the whole brain in the opened head (organs_brain.py) and for the folds one comes to (br_skin.py), so that the one passes into the other. After photographs: a brain just
taken out (Wikimedia Commons, Brain_autopsy_lateral_view.jpg) and cortex in open surgery (Craniotomy_Arachnoid.jpg): cream folds with a blush of blood, close to each other; between them no dark gap but a soft valley the
milky clear skin runs over, mauve, dark only along the crease itself; blue-violet veins lie in the valleys, dark red twigs come up out of them and spread over the crowns. The colours themselves are ours."""
import numpy as np
from kit import lin, smoothstep as S_
mix = lambda a, b, t: a * (1 - np.clip(t, 0, 1)[..., None]) + b * np.clip(t, 0, 1)[..., None]
L = lambda c, like: lin(c).reshape((1,) * (np.ndim(like)) + (3,))
def crown(big, blood, fine): c = mix(L('#cbab9b', big), L('#e6d2c2', big), .5 + .9 * big); c = mix(c, L('#bd6e62', big), .10 + .44 * blood); return c * (1 + .09 * fine)[..., None]
def groove(c, dd): a, b = S_(.35, 1.9, dd), S_(2.15, 3.05, dd); c = mix(c * (1 - .12 * a)[..., None], L('#906c72', dd), .52 * a); return mix(c, L('#43262d', dd), .80 * b)
MILK = '#cfc0c4'
#            its colour where thick, where thin, how dark the skin beside it
VES = dict(vein=('#443348', '#8a656f', .26), art=('#8c1d18', '#ab4a3e', .24))
