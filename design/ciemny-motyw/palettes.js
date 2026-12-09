// Trzy palety ciemnego brązu. bgRamp: [jasność oryginału → jasność w ciemnym motywie]
module.exports = {
  kakao: { // Gorzkie kakao: ciepły, czerwonawy brąz
    bgH: 18, bgS: .30, bgRamp: [[0, .045], [.12, .075], [.25, .105], [.6, .14], [.82, .165], [.9, .205], [1, .255]],
    txtH: 36, txtS: .55, txt: .89, lineH: 22, lineS: .28, line0: .17, lineK: .26, accFg: .66, accSat: .95, accL: 1.05,
  },
  orzech: { // Ciemny orzech: oliwkowo-żółtawy, trochę jaśniejszy
    bgH: 34, bgS: .25, bgRamp: [[0, .06], [.12, .09], [.25, .125], [.6, .16], [.82, .19], [.9, .235], [1, .29]],
    txtH: 42, txtS: .5, txt: .9, lineH: 36, lineS: .24, line0: .2, lineK: .26, accFg: .69, accSat: .9, accL: 1.08,
  },
  wegiel: { // Węgiel z miedzią: prawie obojętny grafit, akcenty miedziane zamiast złota
    bgH: 24, bgS: .08, bgRamp: [[0, .045], [.12, .075], [.25, .105], [.6, .135], [.82, .16], [.9, .2], [1, .245]],
    txtH: 32, txtS: .22, txt: .9, lineH: 24, lineS: .1, line0: .18, lineK: .25, accFg: .66, accSat: .9, accL: 1.05,
    goldTo: [24, .58],
  },
};
