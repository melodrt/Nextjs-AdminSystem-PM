"use client";
import {
  useGetTeamsQuery,
  useDeleteTeamMutation,
  Team,
} from "@/state/api";
import React, { useState } from "react";
import { useAppSelector } from "../redux";
import Header from "@/components/Header";
import {
  DataGrid,
  GridColDef,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import { Edit, Delete } from "@mui/icons-material";
import { dataGridClassNames, dataGridSxStyles } from "@/lib/utils";
import ModalNewTeam from "./ModalNewTeam";
import ConfirmDialog from "@/components/ConfirmDialog";
import { showToast } from "@/lib/toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const CustomToolbar = ({ onAddClick }: { onAddClick: () => void }) => {
  const { t } = useLanguage();
  return (
    <GridToolbarContainer className="toolbar flex gap-2 items-center justify-between w-full">
      <div className="flex gap-2">
        <GridToolbarFilterButton />
        <GridToolbarExport />
      </div>
      <button
        onClick={onAddClick}
        className="rounded bg-blue-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {t("team.createNew")}
      </button>
    </GridToolbarContainer>
  );
};

const Teams = () => {
  const { data: teams, isLoading, isError } = useGetTeamsQuery();
  const [deleteTeam] = useDeleteTeamMutation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);

  const canEdit = user?.role === "admin" || user?.role === "pm";

  const handleEdit = (team: Team) => {
    setSelectedTeam(team);
    setIsModalOpen(true);
  };

  const handleDelete = (team: Team) => {
    setTeamToDelete(team);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!teamToDelete) return;
    
    try {
      await deleteTeam(teamToDelete.id).unwrap();
      showToast.success(t("team.deleteSuccess"));
      setDeleteConfirmOpen(false);
      setTeamToDelete(null);
    } catch (error: any) {
      const errorMessage = error?.data?.message || error?.message || t("team.saveError");
      showToast.error(errorMessage);
    }
  };

  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 80 },
    { field: "teamName", headerName: t("team.name"), width: 250, flex: 1 },
    {
      field: "productOwnerUsername",
      headerName: t("team.productOwner"),
      width: 200,
    },
    {
      field: "projectManagerUsername",
      headerName: t("team.projectManager"),
      width: 200,
    },
    ...(canEdit
      ? [
          {
            field: "actions",
            type: "actions",
            headerName: "Acciones",
            width: 120,
            getActions: (params) => [
              <GridActionsCellItem
                key="edit"
                icon={<Edit />}
                label={t("team.editAction")}
                onClick={() => handleEdit(params.row)}
                showInMenu={false}
              />,
              <GridActionsCellItem
                key="delete"
                icon={<Delete />}
                label={t("team.delete")}
                onClick={() => handleDelete(params.row)}
                showInMenu={false}
                disabled={user?.role !== "admin"}
              />,
            ],
          },
        ]
      : []),
  ];

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
          <p className="text-gray-600 dark:text-gray-400">{t("general.loading")}</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        <div className="text-center text-red-600 dark:text-red-400">
          <p className="text-lg font-semibold">{t("general.error")}</p>
          <p className="text-sm">{t("general.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col p-4 md:p-8">
      <Header name={t("teams")} />
      <div style={{ height: 650, width: "100%" }} className="mt-4">
        <DataGrid
          rows={teams || []}
          columns={columns}
          pagination
          pageSizeOptions={[10, 25, 50, 100]}
          slots={{
            toolbar: () => (
              <CustomToolbar
                onAddClick={() => {
                  setSelectedTeam(null);
                  setIsModalOpen(true);
                }}
              />
            ),
          }}
          className={dataGridClassNames}
          sx={dataGridSxStyles(isDarkMode)}
          disableRowSelectionOnClick
        />
      </div>

      <ModalNewTeam
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTeam(null);
        }}
        team={selectedTeam}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        title={t("team.deleteConfirm")}
        message={`${t("team.deleteMessage")} "${teamToDelete?.teamName}"? ${t("team.deleteWarning")}`}
        confirmText={t("team.delete")}
        cancelText={t("general.cancel")}
        confirmColor="error"
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setTeamToDelete(null);
        }}
      />
    </div>
  );
};

export default Teams;
