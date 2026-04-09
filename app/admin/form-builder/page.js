"use client";
import { useCallback, useEffect, useState } from "react";
import { CirclePlus, Save, Trash2, Plus, X } from "lucide-react";
import AdminShell from "../../component/AdminShell";
import StatusMessage from "../../component/StatusMessage";
import useAdminSession from "../../component/useAdminSession";
import { requestJson } from "../../component/requestJson";

const emptyField = () => ({
  label: "",
  type: "text",
  options: []
});

export default function FormBuilderPage() {
  const { ready, admin, authHeaders, logout } = useAdminSession();
  const [formSchema, setFormSchema] = useState([emptyField()]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const fetchFormSchema = useCallback(async () => {
    try {
      setLoading(true);
      const { response: res, data } = await requestJson(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/form`,
        { headers: authHeaders }
      );

      if (res.status === 401) {
        logout();
        return;
      }

      if (!res.ok) {
        setStatus({ type: "error", message: data.msg || "Failed to load form schema" });
        return;
      }

      setFormSchema(data.formSchema?.length ? data.formSchema : [emptyField()]);
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus({ type: "error", message: "Request timed out. Please try again." });
      } else {
        setStatus({ type: "error", message: "Unable to reach server" });
      }
    } finally {
      setLoading(false);
    }
  }, [authHeaders, logout]);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!process.env.NEXT_PUBLIC_API_URL) {
      setStatus({ type: "error", message: "API URL is not configured." });
      setLoading(false);
      return;
    }

    fetchFormSchema();
  }, [ready, fetchFormSchema]);

  const updateField = (index, patch) => {
    setFormSchema((prev) => prev.map((field, i) => (i === index ? { ...field, ...patch } : field)));
  };

  const addField = () => {
    setFormSchema((prev) => [...prev, emptyField()]);
  };

  const removeField = (index) => {
    setFormSchema((prev) => prev.filter((_, i) => i !== index));
  };

  const addOption = (index) => {
    setFormSchema((prev) =>
      prev.map((field, i) =>
        i === index ? { ...field, options: [...(field.options || []), ""] } : field
      )
    );
  };

  const updateOption = (fieldIndex, optionIndex, value) => {
    setFormSchema((prev) =>
      prev.map((field, i) => {
        if (i !== fieldIndex) {
          return field;
        }

        const nextOptions = [...(field.options || [])];
        nextOptions[optionIndex] = value;

        return {
          ...field,
          options: nextOptions
        };
      })
    );
  };

  const removeOption = (fieldIndex, optionIndex) => {
    setFormSchema((prev) =>
      prev.map((field, i) => {
        if (i !== fieldIndex) {
          return field;
        }

        return {
          ...field,
          options: (field.options || []).filter((_, idx) => idx !== optionIndex)
        };
      })
    );
  };

  const saveSchema = async () => {
    const payload = {
      formSchema: formSchema.map((field) => ({
        label: field.label.trim(),
        type: field.type,
        options: (field.options || []).map((option) => option.trim()).filter(Boolean)
      }))
    };

    try {
      setSaving(true);
      const { response: res, data } = await requestJson(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/form`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders
          },
          body: JSON.stringify(payload)
        }
      );

      if (res.status === 401) {
        logout();
        return;
      }

      if (!res.ok) {
        setStatus({ type: "error", message: data.msg || "Failed to save form schema" });
        return;
      }

      setFormSchema(data.formSchema || []);
      setStatus({ type: "success", message: "Form schema saved" });
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus({ type: "error", message: "Request timed out. Please try again." });
      } else {
        setStatus({ type: "error", message: "Unable to reach server" });
      }
    } finally {
      setSaving(false);
    }
  };

  if (!ready) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <AdminShell
      title="Form Builder"
      subtitle="Create your organization specific feedback form"
      organizationName={admin?.organizationName}
      onLogout={logout}
    >
      <StatusMessage type={status.type} message={status.message} className="mb-3" />

      <div className="card-premium p-5 mb-4 fade-up">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">Fields</h3>
          <button onClick={addField} className="btn-premium btn-primary inline-flex items-center gap-2">
            <CirclePlus size={16} />
            Add Field
          </button>
        </div>

        {loading && <p className="text-muted">Loading form schema...</p>}

        {!loading && (
          <div className="space-y-4">
            {formSchema.map((field, index) => (
              <div key={index} className="soft-surface rounded-xl p-3.5 hover:-translate-y-0.5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <input
                    className="input-premium"
                    placeholder="Field label"
                    value={field.label}
                    onChange={(e) => updateField(index, { label: e.target.value })}
                  />

                  <select
                    className="input-premium"
                    value={field.type}
                    onChange={(e) => updateField(index, { type: e.target.value, options: e.target.value === "dropdown" ? field.options || [] : [] })}
                  >
                    <option value="text">Input (text)</option>
                    <option value="textarea">Textarea</option>
                    <option value="dropdown">Dropdown (select)</option>
                    <option value="rating">Rating (1-5)</option>
                  </select>

                  <button
                    onClick={() => removeField(index)}
                    className="btn-premium bg-rose-500 text-white inline-flex items-center justify-center gap-2"
                    disabled={formSchema.length === 1}
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>

                {field.type === "dropdown" && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted">Dropdown options</p>
                      <button
                        onClick={() => addOption(index)}
                        className="btn-premium btn-secondary text-sm inline-flex items-center gap-1"
                      >
                        <Plus size={14} />
                        Add option
                      </button>
                    </div>

                    <div className="space-y-2">
                      {(field.options || []).map((option, optionIndex) => (
                        <div key={optionIndex} className="flex gap-2">
                          <input
                            className="input-premium flex-1"
                            placeholder={`Option ${optionIndex + 1}`}
                            value={option}
                            onChange={(e) => updateOption(index, optionIndex, e.target.value)}
                          />
                          <button
                            onClick={() => removeOption(index, optionIndex)}
                            className="btn-premium btn-secondary inline-flex items-center"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={saveSchema}
        disabled={saving || loading}
        className="btn-premium bg-emerald-500 text-white disabled:opacity-60 inline-flex items-center gap-2"
      >
        <Save size={16} />
        {saving ? "Saving..." : "Save form configuration"}
      </button>
    </AdminShell>
  );
}

