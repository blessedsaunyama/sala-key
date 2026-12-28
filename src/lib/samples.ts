/** Verified examples used by the Crypto Tool, Frequency Analysis workbench and Learn page. */

export const SAMPLE_PARAGRAPH =
  'Cryptography is the practice and study of techniques for secure communication in the presence of adversaries. Modern systems rely on strong mathematical assumptions, careful engineering, and well tested protocols. Throughout history, secret messages shaped wars, diplomacy, commerce, and private life, and the struggle between code makers and code breakers drove mathematics forward. When people reuse a short keyword in a classical cipher, patterns from ordinary language survive inside the ciphertext, and patient analysts can measure those patterns to recover the hidden structure.';

export const SAMPLE_AES_PASSPHRASE = 'correct-horse-battery-staple';
export const SAMPLE_AES_PLAINTEXT = 'Meet me at the old bridge at midnight. Bring the blue notebook.';
/** AES-256-GCM SKG1 envelope for SAMPLE_AES_PLAINTEXT with SAMPLE_AES_PASSPHRASE. */
export const SAMPLE_AES_GCM_CIPHERTEXT =
  'U0tHMQAJJ8C1RFM+JYpOTtZpOLWmbbPSrZXbrIroYq9BLagPw6uP9vWj0hyN6OUGAIS8KS1B/GkF6vleKb8scxCgdZ1bC+dWjYaBFiH5nQBydloNtnIpW+2DCNk3txUu7I7tdl3d6mIrSrY1uxvaIqFYXw==';
/** OpenSSL / CryptoJS AES-256-CBC ciphertext for SAMPLE_AES_PLAINTEXT with SAMPLE_AES_PASSPHRASE. */
export const SAMPLE_AES_CBC_CIPHERTEXT =
  'U2FsdGVkX18reQUGwdKDZ4lpl3Ui7Pbmxo49blPiymLrGBQ2qN6xR/K8++mtseBCSP2IyEUsdsKggNoieCgibuXutIhiqUD5i5L5L97wtTE=';

export const SAMPLE_VIGENERE_KEY = 'LEMON';
/** SAMPLE_PARAGRAPH encrypted with Vigenère key LEMON. */
export const SAMPLE_VIGENERE_CIPHERTEXT =
  'Nvkdgzkdocsc ug gsi bfnnxuqr lrp ggfhk cs eiovatugsf qsd grnyds pzqyiatgmhvzr ub gsi bfrdizqr zj mripveoetie. Aboidb fjwfszd vqzl zr ehezrs anelqanemooy lweizaxucad, gmfrqyx sarmzsrcmzu, nyh isyw xqggph bfbesocyd. Xtfbfktche luggzvk, grnvqh zpweotpw evnaip kncw, pwcwsyopj, gaazpvos, nyh bfvgefs ytjq, oao xts fevgutwi nsghiqb pzhq anvidg nyh ocqp fdsnvidg qcshs zlxtszlxuqf qsdknch. Ivry tqccwi dshdi m guzvf yrjaafq tr m qylwewplp owcsid, dnexqfad jdcz zvpwalvk znykgotp wgfitzq wadmps gsi owcsidhrix, mbq aefwryx mbnwcehf nez arlwgfr elagr aefhrcre hb ciocipv fvr smprry wffhnxgfr.';

/** SAMPLE_PARAGRAPH encrypted with Caesar shift 7. */
export const SAMPLE_CAESAR_CIPHERTEXT =
  'Jyfwavnyhwof pz aol wyhjapjl huk zabkf vm aljoupxblz mvy zljbyl jvttbupjhapvu pu aol wylzlujl vm hkclyzhyplz. Tvklyu zfzaltz ylsf vu zayvun thaolthapjhs hzzbtwapvuz, jhylmbs lunpullypun, huk dlss alzalk wyvavjvsz. Aoyvbnovba opzavyf, zljyla tlzzhnlz zohwlk dhyz, kpwsvthjf, jvttlyjl, huk wypchal spml, huk aol zaybnnsl iladllu jvkl thrlyz huk jvkl iylhrlyz kyvcl thaolthapjz mvydhyk. Dolu wlvwsl ylbzl h zovya rlfdvyk pu h jshzzpjhs jpwoly, whaalyuz myvt vykpuhyf shunbhnl zbycpcl puzpkl aol jpwolyalea, huk whaplua huhsfzaz jhu tlhzbyl aovzl whaalyuz av yljvcly aol opkklu zaybjabyl.';

export const HASH_SAMPLE_TEXT = 'Hello World';
export const ENCODE_SAMPLE_TEXT = 'SalaKey: secret key 🔐';
