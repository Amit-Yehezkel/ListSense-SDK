package com.amit.listsense.sdk.rules

import java.util.Locale

internal class ContentRuleEngine {

    private val rules: MutableList<ContentRule> = mutableListOf()

    @Synchronized
    fun updateRules(newRules: List<ContentRule>) {
        val validRules = newRules
            .filter { rule ->
                rule.word.isNotBlank() && rule.isActive
            }
            .map { rule ->
                rule.copy(
                    word = rule.word.trim(),
                    reason = cleanOptionalText(rule.reason)
                )
            }

        rules.clear()
        rules.addAll(validRules)
    }

    @Synchronized
    fun check(contentText: String?): ContentCheckResult {
        if (contentText.isNullOrBlank()) {
            return ContentCheckResult(
                allowed = true
            )
        }

        val normalizedText = normalizeForMatching(contentText)

        val matchedRules = rules.filter { rule ->
            rule.isActive &&
                    rule.word.isNotBlank() &&
                    normalizedText.contains(normalizeForMatching(rule.word))
        }

        if (matchedRules.isEmpty()) {
            return ContentCheckResult(
                allowed = true
            )
        }

        val strongestRule = selectStrongestRule(matchedRules)
        val matchedWords = matchedRules
            .map { rule -> rule.word }
            .distinct()

        return when (strongestRule.action) {
            ContentRuleAction.HIDE -> {
                ContentCheckResult(
                    allowed = false,
                    action = ContentRuleAction.HIDE,
                    matchedWords = matchedWords,
                    reason = strongestRule.reason ?: "BLOCKED_WORD"
                )
            }

            ContentRuleAction.WARNING -> {
                ContentCheckResult(
                    allowed = true,
                    action = ContentRuleAction.WARNING,
                    matchedWords = matchedWords,
                    reason = strongestRule.reason ?: "WARNING_WORD"
                )
            }

            ContentRuleAction.MARK_ONLY -> {
                ContentCheckResult(
                    allowed = true,
                    action = ContentRuleAction.MARK_ONLY,
                    matchedWords = matchedWords,
                    reason = strongestRule.reason ?: "MARKED_WORD"
                )
            }
        }
    }

    private fun selectStrongestRule(matchedRules: List<ContentRule>): ContentRule {
        // If multiple rules match, the strictest action wins.
        return matchedRules.minByOrNull { rule ->
            getActionPriority(rule.action)
        } ?: matchedRules.first()
    }

    private fun getActionPriority(action: ContentRuleAction): Int {
        return when (action) {
            ContentRuleAction.HIDE -> 0
            ContentRuleAction.WARNING -> 1
            ContentRuleAction.MARK_ONLY -> 2
        }
    }

    private fun normalizeForMatching(value: String): String {
        return value.trim().lowercase(Locale.ROOT)
    }

    private fun cleanOptionalText(value: String?): String? {
        val cleanedValue = value.orEmpty().trim()

        if (cleanedValue.isEmpty()) {
            return null
        }

        return cleanedValue
    }
}