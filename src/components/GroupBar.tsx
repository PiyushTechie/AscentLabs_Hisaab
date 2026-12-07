import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Pencil,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { MAX_GROUP_NAME_LENGTH, type Group } from '../types/hisaab';
import { AlertDialog } from './ui/AlertDialog';
import { Button } from './ui/button';
import { VercelTabs } from './ui/VercelTabs';

interface GroupBarProps {
  groups: Group[];
  activeGroup: Group;
  onSwitchGroup: (groupId: string) => void;
  onAddGroup: (name: string) => void;
  onRenameGroup: (groupId: string, name: string) => void;
  onDeleteGroup: (groupId: string) => void;
}

export function GroupBar({
  groups,
  activeGroup,
  onSwitchGroup,
  onAddGroup,
  onRenameGroup,
  onDeleteGroup,
}: GroupBarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    onAddGroup(newGroupName);
    setNewGroupName('');
    setIsCreating(false);
  };

  const handleStartRename = () => {
    setMenuOpen(false);
    setRenameValue(activeGroup.name);
    setIsRenaming(true);
  };

  const handleSaveRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (renameValue.trim()) {
      onRenameGroup(activeGroup.id, renameValue);
    }
    setIsRenaming(false);
  };

  const handleRequestDelete = () => {
    setMenuOpen(false);
    setConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    setConfirmDeleteOpen(false);
    onDeleteGroup(activeGroup.id);
  };

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#EFF3F6] p-1.5">
            <VercelTabs
              tabs={groups.map((g) => ({ id: g.id, label: g.name }))}
              activeTabId={activeGroup.id}
              onTabChange={onSwitchGroup}
            />

            {isCreating ? (
              <form
                onSubmit={handleCreate}
                className="flex items-center gap-1 pl-1 pr-0.5"
              >
                <input
                  type="text"
                  value={newGroupName}
                  maxLength={MAX_GROUP_NAME_LENGTH}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g. Goa Trip"
                  autoFocus
                  className="h-10 w-40 rounded-full border border-slate-300 bg-white px-3.5 text-sm focus:border-teal-500 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Create group"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-white hover:bg-teal-700"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Cancel new group"
                  onClick={() => {
                    setIsCreating(false);
                    setNewGroupName('');
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsCreating(true)}
                className="group inline-flex h-10 cursor-pointer items-center gap-2 rounded-full pl-3.5 pr-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
              >
                <span>New Group</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200/90 text-slate-600 transition group-hover:bg-slate-300/80 group-hover:text-slate-900">
                  <img
                    src="/add-group.png"
                    alt=""
                    className="h-5 w-5 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isRenaming ? (
              <form onSubmit={handleSaveRename} className="flex items-center gap-2">
                <input
                  type="text"
                  value={renameValue}
                  maxLength={MAX_GROUP_NAME_LENGTH}
                  onChange={(e) => setRenameValue(e.target.value)}
                  autoFocus
                  className="rounded-md border border-slate-300 px-2.5 py-1 text-sm font-medium focus:border-teal-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-md bg-teal-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-700"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsRenaming(false)}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div ref={menuRef} className="relative">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="Group options"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <Settings2 className="h-3.5 w-3.5 text-slate-500" />
                  <span>Manage</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </Button>

                <div
                  role="menu"
                  className={`absolute right-0 z-30 mt-1.5 w-44 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg transition-all duration-150 ease-out ${
                    menuOpen
                      ? 'pointer-events-auto scale-100 opacity-100 translate-y-0'
                      : 'pointer-events-none scale-95 opacity-0 -translate-y-1'
                  }`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleStartRename}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                  >
                    <Pencil className="h-3.5 w-3.5 text-slate-500" />
                    Rename
                  </button>

                  {groups.length > 1 && (
                    <>
                      <div className="my-1 h-px bg-slate-100" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleRequestDelete}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete Group
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <AlertDialog
        open={confirmDeleteOpen}
        title={`Delete "${activeGroup.name}"?`}
        description={`This will permanently remove ${activeGroup.people.length} member(s) and ${activeGroup.expenses.length} expense(s) in this group. This action cannot be undone.`}
        confirmLabel="Delete Group"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
}
