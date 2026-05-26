import { useState } from 'react';
import {
  Users,
  Plus,
  History,
  Edit,
  Trash2,
  Save,
  X,
} from 'lucide-react';

import { Crew, CrewMember } from '@/types';
import { toast } from 'sonner';

interface Props {
  crew: Crew;

  addCrewMember: (
    crewId: string,
    member: Omit<CrewMember, 'id'>
  ) => Promise<boolean>;

  updateCrewMember: (
    crewId: string,
    memberId: string,
    data: Partial<CrewMember>
  ) => Promise<boolean>;

  removeCrewMember: (
    crewId: string,
    memberId: string
  ) => Promise<boolean>;

  showMemberHistory: boolean;

  setShowMemberHistory: (v: boolean) => void;
}

const isLicenseExpiringSoon = (
  expiry?: string
) => {
  if (!expiry) return false;

  const diff =
    new Date(expiry).getTime() - Date.now();

  return (
    diff > 0 &&
    diff < 90 * 24 * 60 * 60 * 1000
  );
};

export const CrewMembersSection = ({
  crew,
  addCrewMember,
  updateCrewMember,
  removeCrewMember,
  showMemberHistory,
  setShowMemberHistory,
}: Props) => {

  const members = crew.members ?? [];

  const [showAddMember, setShowAddMember] =
    useState(false);

  const [newMember, setNewMember] =
    useState({
      name: '',
      dni: '',
      role: 'Técnico',
      hasLicense: false,
      licenseExpiry: '',
      status: 'activo' as
        | 'activo'
        | 'inactivo',
    });

  const [
    editingMemberId,
    setEditingMemberId,
  ] = useState<string | null>(null);

  const [editMember, setEditMember] =
    useState<Partial<CrewMember>>({});

  // =========================
  // AGREGAR
  // =========================
  const handleAddMember = async () => {

    if (!newMember.name.trim()) {
      toast.error(
        'El nombre es obligatorio.'
      );
      return;
    }

    const ok = await addCrewMember(
      crew.id,
      {
        name: newMember.name.trim(),

        dni:
          newMember.dni.trim() ||
          undefined,

        role: newMember.role,

        hasLicense:
          newMember.hasLicense,

        licenseExpiry:
          newMember.hasLicense
            ? newMember.licenseExpiry
            : undefined,

        status: newMember.status,
      }
    );

    if (!ok) {
      toast.error(
        'Error agregando miembro.'
      );
      return;
    }

    setNewMember({
      name: '',
      dni: '',
      role: 'Técnico',
      hasLicense: false,
      licenseExpiry: '',
      status: 'activo',
    });

    setShowAddMember(false);

    toast.success('Miembro agregado.');
  };

  // =========================
  // EDITAR
  // =========================
  const handleStartEdit = (
    m: CrewMember
  ) => {

    setEditingMemberId(m.id);

    setEditMember({
      ...m,
    });
  };

  const handleSaveEdit = async () => {

    if (!editingMemberId) return;

    const ok =
      await updateCrewMember(
        crew.id,
        editingMemberId,
        editMember
      );

    if (!ok) {
      toast.error(
        'Error actualizando miembro.'
      );
      return;
    }

    setEditingMemberId(null);

    toast.success(
      'Miembro actualizado.'
    );
  };

  // =========================
  // ELIMINAR
  // =========================
  const handleRemoveMember = async (
    memberId: string
  ) => {

    const ok =
      await removeCrewMember(
        crew.id,
        memberId
      );

    if (!ok) {
      toast.error(
        'Error removiendo miembro.'
      );
      return;
    }

    toast.success(
      'Miembro removido.'
    );
  };

  return (
    <div className="mb-6 rounded-xl border border-border bg-card overflow-hidden">

      {/* HEADER */}
      <div className="px-4 py-3 border-b border-border bg-muted/30 flex items-center justify-between">

        <div className="flex items-center gap-2">

          <Users className="h-4 w-4 text-primary" />

          <h2 className="text-xs font-mono text-muted-foreground uppercase">
            Miembros ({members.length})
          </h2>

        </div>

        <div className="flex gap-2">

          <button
            onClick={() =>
              setShowMemberHistory(
                !showMemberHistory
              )
            }
            className="text-[10px] text-primary hover:underline flex items-center gap-1"
          >
            <History className="h-3 w-3" />
            Historial
          </button>

          <button
            onClick={() =>
              setShowAddMember(
                !showAddMember
              )
            }
            className="flex items-center gap-1 text-[10px] text-primary hover:underline"
          >
            <Plus className="h-3 w-3" />
            Agregar
          </button>

        </div>

      </div>

      {/* FORM AGREGAR */}
      {showAddMember && (

        <div className="p-4 border-b border-border bg-muted/20 space-y-3">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

            <input
              type="text"
              placeholder="Nombre"
              value={newMember.name}
              onChange={e =>
                setNewMember(p => ({
                  ...p,
                  name:
                    e.target.value,
                }))
              }
              className="rounded-lg border border-border bg-input px-3 py-2 text-sm"
            />

            <input
              type="text"
              placeholder="DNI"
              value={newMember.dni}
              onChange={e =>
                setNewMember(p => ({
                  ...p,
                  dni:
                    e.target.value,
                }))
              }
              className="rounded-lg border border-border bg-input px-3 py-2 text-sm"
            />

            <select
              value={newMember.role}
              onChange={e =>
                setNewMember(p => ({
                  ...p,
                  role:
                    e.target.value,
                }))
              }
              className="rounded-lg border border-border bg-input px-3 py-2 text-sm"
            >
              <option value="Técnico">
                Técnico
              </option>

              <option value="Chofer">
                Chofer
              </option>

              <option value="Supervisor">
                Supervisor
              </option>

              <option value="Ayudante">
                Ayudante
              </option>

              <option value="Jefe de cuadrilla">
                Jefe de cuadrilla
              </option>
            </select>

            <select
              value={newMember.status}
              onChange={e =>
                setNewMember(p => ({
                  ...p,
                  status:
                    e.target
                      .value as
                      | 'activo'
                      | 'inactivo',
                }))
              }
              className="rounded-lg border border-border bg-input px-3 py-2 text-sm"
            >
              <option value="activo">
                Activo
              </option>

              <option value="inactivo">
                Inactivo
              </option>
            </select>

          </div>

          {/* LICENCIA */}
          <div className="space-y-2">

            <label className="flex items-center gap-2 text-sm">

              <input
                type="checkbox"
                checked={
                  newMember.hasLicense
                }
                onChange={e =>
                  setNewMember(p => ({
                    ...p,
                    hasLicense:
                      e.target.checked,
                  }))
                }
              />

              Posee licencia
            </label>

            {newMember.hasLicense && (

              <input
                type="date"
                value={
                  newMember.licenseExpiry
                }
                onChange={e =>
                  setNewMember(p => ({
                    ...p,
                    licenseExpiry:
                      e.target.value,
                  }))
                }
                className="rounded-lg border border-border bg-input px-3 py-2 text-sm"
              />

            )}

          </div>

          <div className="flex gap-2">

            <button
              onClick={handleAddMember}
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Guardar miembro
            </button>

            <button
              onClick={() =>
                setShowAddMember(false)
              }
              className="rounded-lg border border-border px-4 py-2 text-sm"
            >
              Cancelar
            </button>

          </div>

        </div>

      )}

      {/* LISTA */}
      <div className="divide-y divide-border">

        {members.length === 0 ? (

          <p className="px-4 py-6 text-sm text-muted-foreground text-center">
            Sin miembros. Agregá uno para empezar.
          </p>

        ) : (

          members.map(m => (

            <div
              key={m.id}
              className="px-4 py-3"
            >

              {editingMemberId ===
              m.id ? (

                <div className="space-y-2">

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">

                    <input
                      value={
                        editMember.name ||
                        ''
                      }
                      onChange={e =>
                        setEditMember(
                          p => ({
                            ...p,
                            name:
                              e.target
                                .value,
                          })
                        )
                      }
                      className="rounded-lg border border-border bg-input px-2.5 py-2 text-xs"
                    />

                    <input
                      value={
                        editMember.dni ||
                        ''
                      }
                      onChange={e =>
                        setEditMember(
                          p => ({
                            ...p,
                            dni:
                              e.target
                                .value,
                          })
                        )
                      }
                      placeholder="DNI"
                      className="rounded-lg border border-border bg-input px-2.5 py-2 text-xs"
                    />

                    <select
                      value={
                        editMember.role ||
                        ''
                      }
                      onChange={e =>
                        setEditMember(
                          p => ({
                            ...p,
                            role:
                              e.target
                                .value,
                          })
                        )
                      }
                      className="rounded-lg border border-border bg-input px-2.5 py-2 text-xs"
                    >
                      <option value="Técnico">
                        Técnico
                      </option>

                      <option value="Chofer">
                        Chofer
                      </option>

                      <option value="Supervisor">
                        Supervisor
                      </option>

                      <option value="Jefe de cuadrilla">
                        Jefe de cuadrilla
                      </option>

                      <option value="Ayudante">
                        Ayudante
                      </option>
                    </select>

                    <select
                      value={
                        editMember.status ||
                        'activo'
                      }
                      onChange={e =>
                        setEditMember(
                          p => ({
                            ...p,
                            status:
                              e.target
                                .value as
                                | 'activo'
                                | 'inactivo',
                          })
                        )
                      }
                      className="rounded-lg border border-border bg-input px-2.5 py-2 text-xs"
                    >
                      <option value="activo">
                        Activo
                      </option>

                      <option value="inactivo">
                        Inactivo
                      </option>
                    </select>

                  </div>

                  <div className="flex gap-2">

                    <button
                      onClick={
                        handleSaveEdit
                      }
                      className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs text-primary-foreground"
                    >
                      <Save className="h-3 w-3" />
                      Guardar
                    </button>

                    <button
                      onClick={() =>
                        setEditingMemberId(
                          null
                        )
                      }
                      className="flex items-center gap-1 text-xs text-muted-foreground"
                    >
                      <X className="h-3 w-3" />
                      Cancelar
                    </button>

                  </div>

                </div>

              ) : (

                <div className="flex items-center justify-between">

                  <div>

                    <div className="flex items-center gap-2">

                      <span className="text-sm font-medium">
                        {m.name}
                      </span>

                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          m.status ===
                          'activo'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {m.status ===
                        'activo'
                          ? 'Activo'
                          : 'Inactivo'}
                      </span>

                    </div>

                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">

                      <span className="text-[10px] font-mono text-muted-foreground">
                        {m.role}
                      </span>

                      {m.dni && (

                        <span className="text-[10px] text-muted-foreground">
                          DNI: {m.dni}
                        </span>

                      )}

                      {m.hasLicense && (

                        <span
                          className={`text-[10px] ${
                            isLicenseExpiringSoon(
                              m.licenseExpiry
                            )
                              ? 'text-yellow-500'
                              : 'text-muted-foreground'
                          }`}
                        >
                          Carnet:
                          {' '}
                          {m.licenseExpiry ||
                            'Sí'}
                        </span>

                      )}

                    </div>

                  </div>

                  <div className="flex gap-1">

                    <button
                      onClick={() =>
                        handleStartEdit(
                          m
                        )
                      }
                      className="p-1.5 text-muted-foreground hover:text-primary"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>

                    <button
                      onClick={() =>
                        handleRemoveMember(
                          m.id
                        )
                      }
                      className="p-1.5 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                  </div>

                </div>

              )}

            </div>

          ))

        )}

      </div>

    </div>
  );
};