import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, Trash2 } from 'lucide-react';
import { ROADMAP_STAGES } from '../data/careersAndSkillsData';
import { CustomRoadmapTask, NavModuleId, StudentWorkspaceState } from '../types';

interface PersonalRoadmapProps {
  workspace: StudentWorkspaceState;
  onToggleMilestone: (id: string) => void;
  onAddCustomTask: (task: CustomRoadmapTask) => void;
  onToggleCustomTask: (id: string) => void;
  onDeleteCustomTask: (id: string) => void;
  onNavigate: (module: NavModuleId) => void;
}

function inferDefaultStage(educationLevel: string, classOrYear: string): string {
  const combined = `${educationLevel} ${classOrYear}`.toLowerCase();
  if (combined.includes('10')) return 'class-10';
  if (combined.includes('11') || combined.includes('12')) return 'class-11-12';
  if (combined.includes('1st')) return 'ug-year-1';
  if (combined.includes('2nd')) return 'ug-year-2';
  if (combined.includes('3rd')) return 'ug-year-3';
  if (combined.includes('4th') || combined.includes('final')) return 'ug-year-4';
  if (combined.includes('pg') || combined.includes('phd') || combined.includes('master')) return 'pg-phd';
  return 'ug-year-1';
}

export const PersonalRoadmap: React.FC<PersonalRoadmapProps> = ({
  workspace,
  onToggleMilestone,
  onAddCustomTask,
  onToggleCustomTask,
  onDeleteCustomTask,
  onNavigate,
}) => {
  const defaultStage = useMemo(
    () => inferDefaultStage(workspace.profile.educationLevel, workspace.profile.classOrYear),
    [workspace.profile.educationLevel, workspace.profile.classOrYear]
  );

  const [selectedStageKey, setSelectedStageKey] = useState<string>(defaultStage);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Skills');

  const activeStage = ROADMAP_STAGES.find((s) => s.key === selectedStageKey) || ROADMAP_STAGES[0];
  const stageCustomTasks = workspace.customRoadmapTasks.filter((t) => t.stageKey === activeStage.key);

  const totalOverall =
    ROADMAP_STAGES.reduce((acc, st) => acc + st.milestones.length, 0) + workspace.customRoadmapTasks.length;
  const completedOverall =
    workspace.completedRoadmapIds.length + workspace.customRoadmapTasks.filter((t) => t.completed).length;
  const overallPct = totalOverall > 0 ? Math.round((completedOverall / totalOverall) * 100) : 0;

  const stageTotal = activeStage.milestones.length + stageCustomTasks.length;
  const stageCompleted =
    activeStage.milestones.filter((m) => workspace.completedRoadmapIds.includes(m.id)).length +
    stageCustomTasks.filter((t) => t.completed).length;
  const stagePct = stageTotal > 0 ? Math.round((stageCompleted / stageTotal) * 100) : 0;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddCustomTask({
      id: `custom-${Date.now()}`,
      stageKey: activeStage.key,
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      completed: false,
    });
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Personal Career & 4-Year UG Roadmap</h1>
          <p className="text-sm text-slate-600 mt-1">
            Interactive stage-by-stage checklist from Class 10 through all four UG years and PG/PhD. Mark completed steps or add your own milestones.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-xs text-slate-500">Overall Roadmap</div>
            <div className="text-base font-semibold text-slate-900 tabular-nums">
              {completedOverall} / {totalOverall} completed ({overallPct}%)
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedStageKey(defaultStage)}
            className="px-3 py-1.5 text-xs font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg whitespace-nowrap cursor-pointer"
          >
            Jump to My Stage
          </button>
        </div>
      </header>

      {/* Stage Timeline Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {ROADMAP_STAGES.map((stage) => {
          const customForStage = workspace.customRoadmapTasks.filter((t) => t.stageKey === stage.key);
          const total = stage.milestones.length + customForStage.length;
          const done =
            stage.milestones.filter((m) => workspace.completedRoadmapIds.includes(m.id)).length +
            customForStage.filter((t) => t.completed).length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const isCurrent = stage.key === selectedStageKey;

          return (
            <button
              key={stage.key}
              type="button"
              onClick={() => setSelectedStageKey(stage.key)}
              className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className={`text-[11px] font-mono tabular-nums ${isCurrent ? 'text-blue-200' : 'text-slate-500'}`}>
                {done}/{total} · {pct}%
              </div>
              <div className="text-xs font-semibold mt-1 line-clamp-2">{stage.label.split('—')[0].trim()}</div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Workspace */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs text-blue-800 font-medium">
              {activeStage.key === defaultStage ? 'Recommended Current Stage · ' : ''}
              Stage Completion: <span className="tabular-nums font-mono">{stagePct}%</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">{activeStage.label}</h2>
            <p className="text-sm text-slate-600 mt-1">{activeStage.focusSummary}</p>
          </div>
          <div className="w-full sm:w-44">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-800 transition-all" style={{ width: `${stagePct}%` }} />
            </div>
            <div className="text-xs text-slate-500 mt-1.5 text-right tabular-nums">
              {stageCompleted} of {stageTotal} milestones
            </div>
          </div>
        </div>

        {/* Built-in Milestones */}
        <div className="divide-y divide-slate-200">
          {activeStage.milestones.map((item) => {
            const done = workspace.completedRoadmapIds.includes(item.id);
            return (
              <div key={item.id} className="py-3.5 first:pt-0 flex items-start justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onToggleMilestone(item.id)}
                  className="flex items-start gap-3.5 text-left flex-1 cursor-pointer group"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? 'bg-blue-900 border-blue-900 text-white'
                        : 'bg-white border-slate-300 group-hover:border-blue-700'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div className="space-y-0.5">
                    <div className={`text-sm font-medium ${done ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {item.category} · {item.description}
                    </div>
                  </div>
                </button>

                {item.actionLinkModule && (
                  <button
                    type="button"
                    onClick={() => onNavigate(item.actionLinkModule!)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 mt-1 cursor-pointer"
                  >
                    Open Tool <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          {/* Custom Student Tasks */}
          {stageCustomTasks.map((task) => (
            <div key={task.id} className="py-3.5 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onToggleCustomTask(task.id)}
                className="flex items-start gap-3.5 text-left flex-1 cursor-pointer group"
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? 'bg-blue-900 border-blue-900 text-white'
                      : 'bg-white border-slate-300 group-hover:border-blue-700'
                  }`}
                >
                  {task.completed && <Check className="w-3.5 h-3.5" />}
                </span>
                <div>
                  <div className={`text-sm font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.title}
                  </div>
                  <div className="text-xs text-slate-500">Personal Goal · {task.category}</div>
                </div>
              </button>
              <button
                type="button"
                aria-label="Remove custom milestone"
                onClick={() => onDeleteCustomTask(task.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Custom Editable Milestone */}
        <form onSubmit={handleCreateTask} className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder={`Add a custom goal to ${activeStage.label.split('—')[0].trim()}...`}
            className="flex-1 px-3.5 py-2 text-sm bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
          />
          <select
            value={newTaskCategory}
            onChange={(e) => setNewTaskCategory(e.target.value)}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
          >
            <option value="Skills">Skills</option>
            <option value="Projects">Projects</option>
            <option value="Opportunities">Opportunities</option>
            <option value="Academics">Academics</option>
            <option value="Career Prep">Career Prep</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Milestone
          </button>
        </form>
      </section>
    </div>
  );
};
