"""Identifiers shared by Blender, the walk and the historical registry."""
# Camera and aim point for inspecting each asset at its original location.
views = {
    'brick': ([133.50,.42,2.55],[133.32,.125,2.17]),
    'drain': ([126.24,1.24,1.08],[125.52,.05,2.19]),
    'well': ([133.26,2.23,.34],[130,1.21,-1.65]),
    'bathing': ([85,1.91,-5.58],[83.4,.26,-3.45]),
    'pottery': ([81.35,1.04,-7.86],[79.96,.42,-8.77]),
    'weights': ([85.29,.879,-12.095],[85.208,.716,-12.39]),
    'seal': ([85.025,.753,-12.119],[85.02,.704,-12.14]),
    'cart': ([84.26,.94,-11.77],[84.065,.76,-12.23]),
    'ornaments': ([85.628,.903,-12.062],[85.63,.706,-12.19]),
    'bath': ([-30.18,9.12,7.32],[-32,5.95,-.64]),
    'foundation': ([-48,9.08,16.7],[-52,8.74,22]),
}

zones = {
    'Lane': ('town.layout','brick.ratio'), 'Street well': ('well.type',),
    'Courtyard': ('house.court','house.height'), 'Main street': ('town.grid','town.layout'),
    'Citadel': ('town.mound',), 'Great Bath': ('bath.pool','bath.court'),
    'Great Hall': ('hall.blocks','hall.timber'), 'Surroundings': ('town.layout',),
    'Grinding': ('stone.grinding',), 'HouseWear': ('house.court',),
    'StreetWear': ('town.layout',), 'FoundationWear': ('hall.blocks',),
    'Masonry': ('brick.fired','brick.ratio'),
}


def annotate(obj, name, registry):
    group = next((value for prefix,value in [('Court','Courtyard'),('Bath','Great Bath'),
                  ('Lane','Lane'),('Door','Lane'),('Lintel','Lane'),('Reed','Lane'),('Latch','Lane')]
                  if name.startswith(prefix)),name)
    if name in views:
        obj['inspect'] = name
        keys = registry['cards'][name]['claims']
    else:
        keys = zones[group]
    obj['evidence'] = ','.join(k for k in keys if registry['claims'][k]['status']=='verified')
    obj['confidence'] = 'Reconstruction. Placement, finish, wear and missing fabric are inferred.'
