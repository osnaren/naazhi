# Vākyakaraṇa lunar table verification

<!-- cspell:words Vakyakarana Vākyakaraṇa Vararuci Madhava dhruva Joshi Pudukkottai vinadis Ujjain -->

Reviewed 29 December 2026. Compared every numeric row from Joshi's 2022 Vararuci column with a separate transcription of Appendix II of the 1962 Vākyakaraṇa. The downloaded scan matched the transcription's recorded SHA-256, `27b4f655dc3ce19727b58df08a8be120c39c3db896eeeb3182fe6ecab57b3eab`. Visually checked the 13 flagged readings in the scan. Of the 248 rows, 242 match numerically and six differ. The table records the older edition's readings as printed. [Joshi comparison paper](https://www.ijtsrd.com/papers/ijtsrd52171.pdf) · [1962 scan](https://www.ebharatisampat.in/pdfs/ebharati-pdf-1644580379VakyaKarana-LaghuParkasikaVyakhya-Ed-KuppannaSastri-SarmaKV-1962.pdf#page=162) · [Independent CSV transcription and source notes](https://panchangam.astrochaganti.com/docs/research/vakya-1962-lunar-table/README)

`r` denotes a 30° sign. Pages are one-based physical PDF pages of the 1962 scan. Range and complement checks are diagnostics. A complementary pair numbered `n` and `248 - n` should sum to 27°44′ modulo 360°.

| Entry | Joshi reading | 1962 reading | PDF page | Disposition                                                                                                                    |
| ----- | ------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 4     | 1r 08°44′     | 1r 18°44′    | 162      | Confirmed difference. Adjacent motion and complement with 244 recover in the older reading.                                    |
| 5     | 2r 01°19′     | 2r 01°19′    | 162      | Confirmed as printed. Previous row caused the motion flag.                                                                     |
| 15    | 6r 19°02′     | 6r 19°02′    | 162      | Confirmed as printed. Row 233 accounts for the complement flag.                                                                |
| 27    | 11r 26°24′    | 11r 26°24′   | 163      | Confirmed as printed. Row 221 accounts for the complement flag.                                                                |
| 34    | 2r 23°00′     | 2r 23°00′    | 163      | Confirmed as printed. Row 214 accounts for the complement flag.                                                                |
| 57    | 0r 28°28′     | 0r 28°58′    | 164      | Confirmed difference. With the older row 191 reading, the complement recovers.                                                 |
| 100   | 8r 01°17′     | 8r 01°17′    | 165      | Both print 17′. The complement with row 148 needs source review.                                                               |
| 148   | 4r 26°17′     | 4r 26°17′    | 167      | Both print 17′. The complement with row 100 needs source review.                                                               |
| 191   | 11r 28°56′    | 11r 28°46′   | 169      | Confirmed difference. With the older row 57 reading, the complement recovers.                                                  |
| 214   | 10r 04°04′    | 10r 04°44′   | 170      | Confirmed difference. The final digit visible in the older edition restores the complement.                                    |
| 221   | 1r 01°02′     | 1r 01°20′    | 170      | Confirmed difference. The final digit visible in the older edition restores the complement.                                    |
| 233   | 6r 08°04′     | 6r 08°42′    | 170      | Confirmed difference. Use the printed row 233 on page 170. The running header ends at 232, but the body continues through 234. |
| 244   | 11r 09°00′    | 11r 09°00′   | 171      | Confirmed as printed. Row 4 accounts for the complement flag.                                                                  |

Rows 100 and 148 sum to 27°34′ after reducing by 360°. Joshi's separate Madhava column suggests the discrepancy is near row 148, but that is a separate lunar table. The evidence does not authorize assigning a replacement. Compare the Sanskrit mnemonic and a second authoritative edition, then record the reading and reviewer before issuing lunar dates. The table stays out of the app bundles. [Published discrepancy ledger](https://panchangam.astrochaganti.com/docs/operations/vakya-lunar-source-audit-20260919)

## Worked example

The internal sunrise helper now computes the signed reduction from the three edition terms on printed page 255. For example 4 the input daylight is 1,774 vinadis, the place is 24.4 yojanas east of Ujjain and the solar centre term is −21 vinadis. Half the daylight deficit contributes +13, and the longitude term contributes −24.4 × 60 / 55. The sum is approximately −34.61818. The test uses the book's one-decimal precision for the final lunar calculation. The helper takes the edition's signed solar term explicitly. It does not approximate it from the Gregorian date or substitute modern longitude for the historical distance.

The 1962 edition's examples 3 and 4 (printed pp. 253–256, physical pp. 290–293) give Kali day 1844004, quotients 19, 2 and 7, and remainder 154. Rows 153 and 154 give a 14°12′ daily lunar motion. The signed correction of 208 vinadis comes from `32 × 7 − 8 × 2`. Subtract the reference daily motion of 13°11′, multiply the resulting degrees by the signed correction, and apply that many arcseconds to the uncorrected mean-sunrise longitude. This reproduces 4r 11°17′32″. Applying the example's signed local reduction of −34.6 vinadis reproduces 4r 11°09′21″ at Pudukkottai. [Worked examples](https://www.ebharatisampat.in/pdfs/ebharati-pdf-1644580379VakyaKarana-LaghuParkasikaVyakhya-Ed-KuppannaSastri-SarmaKV-1962.pdf#page=290)

`vakyaCorrectedMoon` implements those arithmetic steps with a sourced table and caller-supplied local reduction. A zero remainder needs an authenticated boundary rule. Modern civil-date alignment, true solar longitude, the place correction inputs, and limb transitions still need comparison with dated same-edition outputs. Source arithmetic is covered by a fixture. It leaves the published solar-only coverage as stated in [the calculation notes](native-vakya.md).
