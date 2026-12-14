package kz.sanbazar.shared

/**
 * Pure Kotlin numeral formatter (KZ / RU / EN) with authentic Kazakh & Russian grammar:
 * - Kazakh years use ordinal forms (-ыншы/-інші/-ншы/-нші + "жыл"), "бір мың" for 1000-1999,
 *   and exceptions: жиырмасыншы (20th), қырқыншы (40th).
 * - Russian years use masculine ordinal forms + "год" (двухтысячный год, девяносто седьмой год).
 * - Phone blocks support leading zeros ("05" -> "нөл бес" / "ноль пять").
 */
enum class Lang { KK, RU, EN }
enum class FormatMode { CARDINAL, YEAR }

object NumeralFormatter {
    private val kkUnits = arrayOf("", "бір", "екі", "үш", "төрт", "бес", "алты", "жеті", "сегіз", "тоғыз")
    private val kkTens = arrayOf("", "он", "жиырма", "отыз", "қырық", "елу", "алпыс", "жетпіс", "сексен", "тоқсан")
    private val kkOrdUnits = arrayOf("нөлінші", "бірінші", "екінші", "үшінші", "төртінші", "бесінші", "алтыншы", "жетінші", "сегізінші", "тоғызыншы")
    private val kkOrdTens = arrayOf("", "оныншы", "жиырмасыншы", "отызыншы", "қырқыншы", "елуінші", "алпысыншы", "жетпісінші", "сексенінші", "тоқсаныншы")

    private val ruUnitsM = arrayOf("", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять")
    private val ruUnitsF = arrayOf("", "одна", "две", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять")
    private val ruTeens = arrayOf("десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать")
    private val ruTens = arrayOf("", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто")
    private val ruHundreds = arrayOf("", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот")
    private val ruOrdUnits = arrayOf("нулевой", "первый", "второй", "третий", "четвёртый", "пятый", "шестой", "седьмой", "восьмой", "девятый")
    private val ruOrdTeens = arrayOf("десятый", "одиннадцатый", "двенадцатый", "тринадцатый", "четырнадцатый", "пятнадцатый", "шестнадцатый", "семнадцатый", "восемнадцатый", "девятнадцатый")
    private val ruOrdTens = arrayOf("", "", "двадцатый", "тридцатый", "сороковой", "пятидесятый", "шестидесятый", "семидесятый", "восьмидесятый", "девяностый")
    private val ruOrdHundreds = arrayOf("", "сотый", "двухсотый", "трёхсотый", "четырёхсотый", "пятисотый", "шестисотый", "семисотый", "восьмисотый", "девятисотый")

    private val enUnits = arrayOf("", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine")
    private val enTeens = arrayOf("ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen")
    private val enTens = arrayOf("", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety")

    fun format(number: Int, lang: Lang, mode: FormatMode = FormatMode.CARDINAL): String {
        val n = number.coerceIn(0, 999_999)
        if (n == 0) return when (lang) {
            Lang.KK -> "нөл"
            Lang.RU -> "ноль"
            Lang.EN -> "zero"
        }

        if (mode == FormatMode.YEAR) {
            val thousands = n / 1000
            val rest = n % 1000
            return when (lang) {
                Lang.KK -> {
                    val out = mutableListOf<String>()
                    if (thousands > 0) {
                        val thWord = if (rest == 0) "мыңыншы" else "мың"
                        out += if (thousands <= 9) "${kkUnits[thousands]} $thWord" else "${triadKK(thousands, false, false)} $thWord"
                    }
                    if (rest > 0) out += triadKK(rest, ordinalLast = true, forceBirJuz = thousands > 0)
                    out += "жыл"
                    out.joinToString(" ")
                }
                Lang.RU -> {
                    val out = mutableListOf<String>()
                    if (thousands > 0 && rest == 0) {
                        out += when (thousands) {
                            1 -> "тысячный"
                            2 -> "двухтысячный"
                            3 -> "трёхтысячный"
                            else -> "${triadRU(thousands, true, false)} ${ruThousandWord(thousands)}"
                        }
                    } else {
                        if (thousands > 0) {
                            out += if (thousands == 1) "тысяча" else "${triadRU(thousands, true, false)} ${ruThousandWord(thousands)}"
                        }
                        if (rest > 0) out += triadRU(rest, false, ordinalLast = true)
                    }
                    out += "год"
                    out.joinToString(" ")
                }
                Lang.EN -> format(n, Lang.EN, FormatMode.CARDINAL)
            }
        }

        val thousands = n / 1000
        val rest = n % 1000
        val out = mutableListOf<String>()

        if (thousands > 0) {
            when (lang) {
                Lang.KK -> out += if (thousands == 1) (if (rest > 0) "бір мың" else "мың") else "${triadKK(thousands, false, false)} мың"
                Lang.RU -> out += if (thousands == 1) "тысяча" else "${triadRU(thousands, true, false)} ${ruThousandWord(thousands)}"
                Lang.EN -> out += "${triadEN(thousands)} thousand"
            }
        }
        if (rest > 0) {
            out += when (lang) {
                Lang.KK -> triadKK(rest, ordinalLast = false, forceBirJuz = thousands > 0)
                Lang.RU -> triadRU(rest, false, false)
                Lang.EN -> triadEN(rest)
            }
        }
        return out.joinToString(" ")
    }

    fun formatPhoneBlock(block: String, lang: Lang): String {
        val zero = when (lang) { Lang.KK -> "нөл"; Lang.RU -> "ноль"; Lang.EN -> "zero" }
        if (block.all { it == '0' }) return block.map { zero }.joinToString(" ")
        if (block.startsWith("0")) {
            val rest = block.trimStart('0')
            val zeros = block.length - rest.length
            return "${List(zeros) { zero }.joinToString(" ")} ${format(rest.toInt(), lang, FormatMode.CARDINAL)}"
        }
        return format(block.toInt(), lang, FormatMode.CARDINAL)
    }

    private fun triadKK(n: Int, ordinalLast: Boolean, forceBirJuz: Boolean): String {
        val parts = mutableListOf<String>()
        val h = n / 100
        val t = (n % 100) / 10
        val u = n % 10
        if (h > 0) {
            val isLast = ordinalLast && t == 0 && u == 0
            parts += if (isLast) {
                if (h == 1 && !forceBirJuz) "жүзінші" else "${kkUnits[h]} жүзінші"
            } else {
                if (h == 1 && !forceBirJuz) "жүз" else "${kkUnits[h]} жүз"
            }
        }
        if (t > 0) parts += if (ordinalLast && u == 0) kkOrdTens[t] else kkTens[t]
        if (u > 0) parts += if (ordinalLast) kkOrdUnits[u] else kkUnits[u]
        return parts.joinToString(" ")
    }

    private fun triadRU(n: Int, feminine: Boolean, ordinalLast: Boolean): String {
        val parts = mutableListOf<String>()
        val h = n / 100
        val rem = n % 100
        val units = if (feminine) ruUnitsF else ruUnitsM
        if (h > 0) parts += if (ordinalLast && rem == 0) ruOrdHundreds[h] else ruHundreds[h]
        if (rem in 10..19) {
            parts += if (ordinalLast) ruOrdTeens[rem - 10] else ruTeens[rem - 10]
        } else {
            val t = rem / 10
            val u = rem % 10
            if (t > 0) parts += if (ordinalLast && u == 0) ruOrdTens[t] else ruTens[t]
            if (u > 0) parts += if (ordinalLast) ruOrdUnits[u] else units[u]
        }
        return parts.joinToString(" ")
    }

    private fun triadEN(n: Int): String {
        val parts = mutableListOf<String>()
        val h = n / 100
        val rem = n % 100
        if (h > 0) parts += "${enUnits[h]} hundred"
        if (rem in 10..19) {
            parts += enTeens[rem - 10]
        } else {
            if (rem / 10 > 0) parts += enTens[rem / 10]
            if (rem % 10 > 0) parts += enUnits[rem % 10]
        }
        return parts.joinToString(" ")
    }

    private fun ruThousandWord(n: Int): String {
        val mod100 = n % 100
        val mod10 = n % 10
        return when {
            mod100 in 11..19 -> "тысяч"
            mod10 == 1 -> "тысяча"
            mod10 in 2..4 -> "тысячи"
            else -> "тысяч"
        }
    }
}
