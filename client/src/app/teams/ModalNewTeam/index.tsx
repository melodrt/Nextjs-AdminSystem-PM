"use client";

import Modal from "@/components/Modal";
import {
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useGetUsersQuery,
  Team,
} from "@/state/api";
import { showToast } from "@/lib/toast";
import { useLanguage } from "@/contexts/LanguageContext";
import React, { useState, useEffect } from "react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  team?: Team | null;
};

const ModalNewTeam = ({ isOpen, onClose, team = null }: Props) => {
  const { t } = useLanguage();
  const [createTeam, { isLoading: isCreating }] = useCreateTeamMutation();
  const [updateTeam, { isLoading: isUpdating }] = useUpdateTeamMutation();
  const { data: users } = useGetUsersQuery();
  
  const [teamName, setTeamName] = useState("");
  const [productOwnerUserId, setProductOwnerUserId] = useState<number | null>(null);
  const [projectManagerUserId, setProjectManagerUserId] = useState<number | null>(null);
  const [errors, setErrors] = useState<{
    teamName?: string;
  }>({});

  const isLoading = isCreating || isUpdating;
  const isEditMode = !!team;

  useEffect(() => {
    if (team) {
      setTeamName(team.teamName || "");
      setProductOwnerUserId(team.productOwnerUserId || null);
      setProjectManagerUserId(team.projectManagerUserId || null);
    } else {
      setTeamName("");
      setProductOwnerUserId(null);
      setProjectManagerUserId(null);
    }
    setErrors({});
  }, [team, isOpen]);

  const validateForm = () => {
    const newErrors: { teamName?: string } = {};
    
    if (!teamName.trim()) {
      newErrors.teamName = t("team.nameRequired");
    } else if (teamName.trim().length < 3) {
      newErrors.teamName = t("team.nameMinLength");
    } else if (teamName.trim().length > 100) {
      newErrors.teamName = t("team.nameMaxLength");
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const teamData = {
        teamName: teamName.trim(),
        productOwnerUserId: productOwnerUserId || undefined,
        projectManagerUserId: projectManagerUserId || undefined,
      };

      if (isEditMode && team) {
        await updateTeam({ id: team.id, data: teamData }).unwrap();
        showToast.success(t("team.updateSuccess"));
      } else {
        await createTeam(teamData).unwrap();
        showToast.success(t("team.createSuccess"));
      }
      
      onClose();
    } catch (error: any) {
      const errorMessage = error?.data?.message || error?.message || t("team.saveError");
      showToast.error(errorMessage);
    }
  };

  const inputStyles =
    "w-full rounded border border-gray-300 p-2 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400";
  
  const selectStyles = `${inputStyles} ${errors.teamName ? "border-red-500" : ""}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      name={isEditMode ? t("team.edit") : t("team.createNew")}
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("team.name")} *
          </label>
          <input
            type="text"
            className={selectStyles}
            placeholder={t("team.name")}
            value={teamName}
            onChange={(e) => {
              setTeamName(e.target.value);
              if (errors.teamName) {
                setErrors({ ...errors, teamName: undefined });
              }
            }}
            required
          />
          {errors.teamName && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {errors.teamName}
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("team.productOwner")}
          </label>
          <select
            className={inputStyles}
            value={productOwnerUserId || ""}
            onChange={(e) =>
              setProductOwnerUserId(
                e.target.value ? parseInt(e.target.value) : null
              )
            }
          >
            <option value="">{t("team.selectProductOwner")}</option>
            {users?.map((user) => (
              <option key={user.userId} value={user.userId}>
                {user.username} {user.email ? `(${user.email})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("team.projectManager")}
          </label>
          <select
            className={inputStyles}
            value={projectManagerUserId || ""}
            onChange={(e) =>
              setProjectManagerUserId(
                e.target.value ? parseInt(e.target.value) : null
              )
            }
          >
            <option value="">{t("team.selectProjectManager")}</option>
            {users?.map((user) => (
              <option key={user.userId} value={user.userId}>
                {user.username} {user.email ? `(${user.email})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            disabled={isLoading}
          >
            {t("general.cancel")}
          </button>
          <button
            type="submit"
            className={`flex-1 rounded-md border border-transparent bg-blue-primary px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isLoading ? "cursor-not-allowed opacity-50" : ""
            }`}
            disabled={isLoading}
          >
            {isLoading
              ? isEditMode
                ? t("team.saving")
                : t("team.creating")
              : isEditMode
              ? t("team.save")
              : t("team.create")}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ModalNewTeam;

