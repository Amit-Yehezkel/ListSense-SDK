import { useMemo, useState } from "react";

const DEFAULT_RULE_FORM = {
  word: "",
  action: "WARNING",
  isActive: true,
  reason: "WARNING_WORD",
};

const RULE_ACTIONS = [
  {
    value: "HIDE",
    label: "HIDE",
    defaultReason: "BLOCKED_WORD",
    className: "hide",
  },
  {
    value: "WARNING",
    label: "WARNING",
    defaultReason: "WARNING_WORD",
    className: "warning",
  },
  {
    value: "MARK_ONLY",
    label: "MARK",
    defaultReason: "MARKED_WORD",
    className: "mark",
  },
];

function RulesPage({
  contentRules = [],
  ruleForm,
  setRuleForm,
  onCreateRule,
  onUpdateRule,
  onToggleRule,
  onDeleteRule,
  isSavingRule,
}) {
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [editForm, setEditForm] = useState(DEFAULT_RULE_FORM);
  const [isUpdatingRule, setIsUpdatingRule] = useState(false);

  const rulesSummary = useMemo(() => {
    const activeRules = contentRules.filter((rule) => rule.isActive).length;
    const inactiveRules = contentRules.length - activeRules;

    return {
      totalRules: contentRules.length,
      activeRules,
      inactiveRules,
    };
  }, [contentRules]);

  const summaryCards = [
    {
      label: "Total Rules",
      value: rulesSummary.totalRules,
    },
    {
      label: "Active Rules",
      value: rulesSummary.activeRules,
    },
    {
      label: "Inactive Rules",
      value: rulesSummary.inactiveRules,
    },
  ];

  const isCreateDisabled =
    isSavingRule || !String(ruleForm.word || "").trim();

  const isEditSaveDisabled =
    isUpdatingRule || !String(editForm.word || "").trim();

  function startEdit(rule) {
    setEditingRuleId(rule.id);
    setEditForm({
      word: rule.word || "",
      action: rule.action || "WARNING",
      isActive: Boolean(rule.isActive),
      reason: rule.reason || getDefaultReasonForAction(rule.action),
    });
  }

  function cancelEdit() {
    setEditingRuleId(null);
    setEditForm(DEFAULT_RULE_FORM);
  }

  async function saveEdit(ruleId) {
    if (isEditSaveDisabled) {
      return;
    }

    setIsUpdatingRule(true);

    try {
      const saved = await onUpdateRule(ruleId, {
        ...editForm,
        word: editForm.word.trim(),
        reason: editForm.reason.trim(),
      });

      if (saved) {
        cancelEdit();
      }
    } finally {
      setIsUpdatingRule(false);
    }
  }

  function handleDelete(ruleId) {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this content rule?"
    );

    if (shouldDelete) {
      onDeleteRule(ruleId);
    }
  }

  function updateCreateField(field, value) {
    setRuleForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateEditField(field, value) {
    setEditForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateCreateAction(action) {
    setRuleForm((current) => ({
      ...current,
      action,
      reason: getDefaultReasonForAction(action),
    }));
  }

  function updateEditAction(action) {
    setEditForm((current) => ({
      ...current,
      action,
      reason: getDefaultReasonForAction(action),
    }));
  }

  return (
    <div className="rules-page">
      <section className="rules-summary-grid">
        {summaryCards.map((card) => (
          <div className="rules-summary-card" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </section>

      <div className="rules-layout">
        <form className="panel rule-form-panel" onSubmit={onCreateRule}>
          <span className="panel-kicker">Create Rule</span>

          <div className="rule-form-title">
            <h3>Add new rule</h3>
            <p>
              Create a remote content rule that will be loaded by the Android
              SDK.
            </p>
          </div>

          <label>
            <span className="field-title">Word</span>
            <input
              value={ruleForm.word}
              onChange={(event) =>
                updateCreateField("word", event.target.value)
              }
              placeholder="example: spam"
            />
          </label>

          <label>
            <span className="field-title">Action</span>

            <select
              value={ruleForm.action}
              onChange={(event) => updateCreateAction(event.target.value)}
            >
              {/* Supported remote filtering actions used by the SDK. */}
              {RULE_ACTIONS.map((action) => (
                <option key={action.value} value={action.value}>
                  {action.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="field-title">Reason</span>
            <input
              value={ruleForm.reason}
              onChange={(event) =>
                updateCreateField("reason", event.target.value)
              }
              placeholder="WARNING_WORD"
            />
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={ruleForm.isActive}
              onChange={(event) =>
                updateCreateField("isActive", event.target.checked)
              }
            />
            Active rule
          </label>

          <button
            className="primary-button"
            type="submit"
            disabled={isCreateDisabled}
          >
            {isSavingRule ? "Creating..." : "Create rule"}
          </button>
        </form>

        <section className="panel rules-table-panel">
          <div className="rules-table-header">
            <div>
              <span className="panel-kicker">Existing Rules</span>
              <h3>Managed content rules</h3>
              <p>
                Edit, enable, disable, or delete the rules assigned to this
                application.
              </p>
            </div>

            <div className="rules-count-badge">
              {contentRules.length} rules
            </div>
          </div>

          <div className="table-wrapper">
            <table className="rules-table">
              <thead>
                <tr>
                  <th>Word</th>
                  <th>Action</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Controls</th>
                </tr>
              </thead>

              <tbody>
                {contentRules.map((rule) => {
                  const isEditing = editingRuleId === rule.id;

                  if (isEditing) {
                    return (
                      <tr key={rule.id} className="editing-row">
                        <td>
                          <input
                            className="table-input"
                            value={editForm.word}
                            onChange={(event) =>
                              updateEditField("word", event.target.value)
                            }
                          />
                        </td>

                        <td>
                          <select
                            className="table-input"
                            value={editForm.action}
                            onChange={(event) =>
                              updateEditAction(event.target.value)
                            }
                          >
                            {RULE_ACTIONS.map((action) => (
                              <option key={action.value} value={action.value}>
                                {action.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <input
                            className="table-input"
                            value={editForm.reason}
                            onChange={(event) =>
                              updateEditField("reason", event.target.value)
                            }
                          />
                        </td>

                        <td>
                          <label className="table-checkbox">
                            <input
                              type="checkbox"
                              checked={editForm.isActive}
                              onChange={(event) =>
                                updateEditField(
                                  "isActive",
                                  event.target.checked
                                )
                              }
                            />
                            Active
                          </label>
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="small-button"
                              onClick={() => saveEdit(rule.id)}
                              disabled={isEditSaveDisabled}
                            >
                              {isUpdatingRule ? "Saving..." : "Save"}
                            </button>

                            <button
                              type="button"
                              className="secondary-small-button"
                              onClick={cancelEdit}
                              disabled={isUpdatingRule}
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={rule.id}>
                      <td>
                        <strong className="rule-word">{rule.word}</strong>
                      </td>

                      <td>
                        <span
                          className={`action-badge ${getActionClass(
                            rule.action
                          )}`}
                        >
                          {formatActionLabel(rule.action)}
                        </span>
                      </td>

                      <td>
                        <span className="rule-reason">
                          {rule.reason || "-"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            rule.isActive ? "status active" : "status inactive"
                          }
                        >
                          {rule.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="small-button"
                            onClick={() => startEdit(rule)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="secondary-small-button"
                            onClick={() => onToggleRule(rule)}
                          >
                            {rule.isActive ? "Disable" : "Enable"}
                          </button>

                          <button
                            type="button"
                            className="danger-button"
                            onClick={() => handleDelete(rule.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {contentRules.length === 0 && (
                  <tr>
                    <td colSpan="5">No content rules configured yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function getDefaultReasonForAction(action) {
  const ruleAction = RULE_ACTIONS.find((item) => item.value === action);

  return ruleAction?.defaultReason || "WARNING_WORD";
}

function getActionClass(action) {
  const ruleAction = RULE_ACTIONS.find((item) => item.value === action);

  return ruleAction?.className || "warning";
}

function formatActionLabel(action) {
  const ruleAction = RULE_ACTIONS.find((item) => item.value === action);

  return ruleAction?.label || action || "-";
}

export default RulesPage;