'use client';

import React, { useState } from 'react';
import { Plus, Trash2, ToggleLeft, ToggleRight, Bell, Clock, Globe, User, Mail, Tag, CheckCircle } from 'lucide-react';
import type { MonitoringRule, RuleType, AlertFrequency } from '@/lib/darkweb/types';
import { mockMonitoringRules } from '@/lib/darkweb/mockData';

const typeIcons: Record<RuleType, React.ElementType> = {
  domain: Globe,
  username: User,
  email: Mail,
  keyword: Tag,
};

const freqLabels: Record<AlertFrequency, string> = {
  realtime: 'Real-time',
  daily: 'Daily',
  weekly: 'Weekly',
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

interface NewRuleForm {
  name: string;
  type: RuleType;
  value: string;
  alertFrequency: AlertFrequency;
}

const emptyForm: NewRuleForm = { name: '', type: 'domain', value: '', alertFrequency: 'realtime' };

export default function MonitoringRulesPanel() {
  const [rules, setRules] = useState<MonitoringRule[]>(mockMonitoringRules);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NewRuleForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleRule(id: string) {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    );
  }

  function deleteRule(id: string) {
    setRules((prev) => prev.filter((r) => r.id !== id));
    fetch('/api/darkweb-monitoring', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_rule', id }),
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.value.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/darkweb-monitoring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_rule',
          rule: { ...form, enabled: true },
        }),
      });
      const data = await res.json();
      if (data.rule) {
        setRules((prev) => [data.rule, ...prev]);
        setForm(emptyForm);
        setShowForm(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  }

  const activeCount = rules.filter((r) => r.enabled).length;
  const totalMatches = rules.reduce((s, r) => s + r.matchCount, 0);

  return (
    <div className="space-y-4">
      {/* Summary + add button */}
      <div className="flex items-center justify-between">
        <div className="flex gap-4">
          <div className="text-center">
            <p className="text-lg font-bold text-primary">{activeCount}</p>
            <p className="text-2xs text-muted-foreground">Active Rules</p>
          </div>
          <div className="w-px bg-border" />
          <div className="text-center">
            <p className="text-lg font-bold text-warning">{totalMatches}</p>
            <p className="text-2xs text-muted-foreground">Total Matches</p>
          </div>
          <div className="w-px bg-border" />
          <div className="text-center">
            <p className="text-lg font-bold text-foreground">{rules.length}</p>
            <p className="text-2xs text-muted-foreground">Total Rules</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary border border-primary/30 rounded-md text-xs font-semibold hover:bg-primary/20 transition-all"
        >
          <Plus size={14} />
          Add Rule
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 px-3 py-2 bg-success/10 border border-success/30 rounded-md text-xs text-success">
          <CheckCircle size={13} />
          Monitoring rule created successfully.
        </div>
      )}

      {/* New rule form */}
      {showForm && (
        <form onSubmit={handleSave} className="bg-card border border-primary/30 rounded-lg p-4 space-y-3">
          <p className="text-sm font-semibold text-foreground">New Monitoring Rule</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-2xs text-muted-foreground uppercase tracking-wider font-medium block mb-1">Rule Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Company Domain Watch"
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
              />
            </div>
            <div>
              <label className="text-2xs text-muted-foreground uppercase tracking-wider font-medium block mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as RuleType })}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/60"
              >
                <option value="domain">Domain</option>
                <option value="username">Username</option>
                <option value="email">Email</option>
                <option value="keyword">Keyword</option>
              </select>
            </div>
            <div>
              <label className="text-2xs text-muted-foreground uppercase tracking-wider font-medium block mb-1">Value</label>
              <input
                type="text"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                placeholder={form.type === 'domain' ? 'example.com' : form.type === 'email' ? 'user@corp.io' : form.type === 'username' ? 'jsmith' : 'keyword'}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
              />
            </div>
            <div>
              <label className="text-2xs text-muted-foreground uppercase tracking-wider font-medium block mb-1">Alert Frequency</label>
              <select
                value={form.alertFrequency}
                onChange={(e) => setForm({ ...form, alertFrequency: e.target.value as AlertFrequency })}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/60"
              >
                <option value="realtime">Real-time</option>
                <option value="daily">Daily Digest</option>
                <option value="weekly">Weekly Report</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving || !form.name.trim() || !form.value.trim()}
              className="px-4 py-2 bg-primary text-background rounded-md text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {saving ? 'Saving…' : 'Create Rule'}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setForm(emptyForm); }}
              className="px-4 py-2 bg-muted text-muted-foreground rounded-md text-sm font-medium hover:text-foreground transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Rules list */}
      <div className="space-y-2">
        {rules.map((rule) => {
          const TypeIcon = typeIcons[rule.type];
          return (
            <div
              key={rule.id}
              className={`border rounded-lg p-4 transition-all ${rule.enabled ? 'border-border bg-card' : 'border-border/50 bg-muted/10 opacity-60'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 ${rule.enabled ? 'bg-primary/10' : 'bg-muted'}`}>
                    <TypeIcon size={15} className={rule.enabled ? 'text-primary' : 'text-muted-foreground'} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{rule.name}</p>
                    <p className="text-xs font-mono text-primary">{rule.value}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => toggleRule(rule.id)} title={rule.enabled ? 'Disable rule' : 'Enable rule'}>
                    {rule.enabled
                      ? <ToggleRight size={20} className="text-primary" />
                      : <ToggleLeft size={20} className="text-muted-foreground" />}
                  </button>
                  <button
                    onClick={() => deleteRule(rule.id)}
                    className="text-muted-foreground hover:text-danger transition-colors"
                    title="Delete rule"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-2xs">
                <span className={`px-1.5 py-0.5 rounded border font-medium ${
                  rule.type === 'domain' ? 'text-info bg-info/10 border-info/30'
                    : rule.type === 'username' ? 'text-warning bg-warning/10 border-warning/30'
                    : rule.type === 'email' ? 'text-primary bg-primary/10 border-primary/30'
                    : 'text-muted-foreground bg-muted border-border'
                }`}>
                  {rule.type}
                </span>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Bell size={10} />
                  {freqLabels[rule.alertFrequency]}
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Tag size={10} />
                  {rule.matchCount} matches
                </div>
                {rule.lastTriggered && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock size={10} />
                    Last: {timeAgo(rule.lastTriggered)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
