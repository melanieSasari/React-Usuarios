import { Box } from '@mui/material';
import {
  UserDialog,
  UserFilter,
  UserHeader,
  UserTabla,
  type UserActionState,
} from '../../components';
import { useEffect, useState } from 'react';
import type { UserFilterStatusType, UserType } from '../../components/users/type';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { useAlert, useAxios } from '../../hooks';
import { errorHelper, hanleZodError } from '../../helpers';
import { schemaUser, type UserFormValues } from '../../models';

export const UsersPage = () => {
  const { showAlert } = useAlert();
  const axios = useAxios();

  const [filterStatus, setFilterStatus] = useState<UserFilterStatusType>('all');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<UserType[]>([]);
  const [total, setTotal] = useState(0);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 1,
    pageSize: 10,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);

  useEffect(() => {
    listUsersApi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterStatus, paginationModel, sortModel]);

  const listUsersApi = async () => {
    try {
      const orderBy = sortModel[0]?.field;
      const orderDir = sortModel[0]?.sort;

      const response = await axios.get('/users/list/pagination', {
        params: {
          page: paginationModel.page + 1,
          limit: paginationModel.pageSize,
          search,
          orderBy,
          orderDir,
          status: filterStatus === 'all' ? undefined : filterStatus,
        },
      });

      setUsers(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      showAlert(errorHelper(error), 'error');
    }
  };

  const handleOpenCreateDialog = () => {
    setOpenDialog(true);
    setUser(null);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setUser(null);
  };

  const handleOpenEditDialog = (user: UserType) => {
    setOpenDialog(true);
    setUser(user);
  };

  const handleCreateEdit = async (
    _: UserActionState | undefined,
    formData: FormData
  ) => {
    try {
      const rawData = {
        username: formData.get('username') as string,
        password: formData.get('password') as string | undefined,
        confirmPassword: formData.get('confirmPassword') as string | undefined,
      };

      if (!rawData.username) {
        showAlert('El nombre de usuario es requerido', 'error');
        return;
      }

      if (user?.id) {
        if (user && rawData.username === user.username) {
        showAlert('Debes cambiar el nombre de usuario antes de actualizar', 'error');
        return;
        }
        const payload: Partial<{ username: string; password?: string }> = {
          username: rawData.username,
        };
        if (rawData.password) payload.password = rawData.password;

        await axios.put(`/users/${user.id}`, payload);
        showAlert('Usuario editado', 'success');
      } else {
        schemaUser.parse(rawData);

        await axios.post('/users', {
          username: rawData.username,
          password: rawData.password,
        });
        showAlert('Usuario creado', 'success');
      }

      listUsersApi();
      handleCloseDialog();
      return;
    } catch (error) {
      const err = hanleZodError<UserFormValues>(error, {} as UserFormValues);
      showAlert(err.message, 'error');
      return err;
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const confirmed = window.confirm('¿Estas seguro de eliminar?');
      if (!confirmed) return;

      await axios.delete(`/users/${id}`);
      showAlert('Usuario eliminado', 'success');
      listUsersApi();
    } catch (error) {
      showAlert(errorHelper(error), 'error');
    }
  };

  const handleChangeStatus = async (id: number, status: 'active' | 'inactive') => {
    try {
        const confirmed = window.confirm(
        `¿Estas seguro de cambiar el estado del usuario a ${
            status === 'active' ? 'Activo' : 'Inactivo'
        }?`
        );
        if (!confirmed) return;
        await axios.patch(`/users/${id}`, { status });
        showAlert('Estado del usuario modificado', 'success');
        listUsersApi();
    } catch (error) {
        showAlert(errorHelper(error), 'error');
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      <UserHeader onAdd={handleOpenCreateDialog} />
      <UserFilter
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        setSearch={setSearch}
      />
      <UserTabla
        users={users}
        rowCount={total}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        sortModel={sortModel}
        setSortModel={setSortModel}
        onEdit={handleOpenEditDialog}
        onDelete={handleDelete}
        onChangeStatus={handleChangeStatus}
      />
      <UserDialog
        open={openDialog}
        user={user}
        onClose={handleCloseDialog}
        handleCreateEdit={handleCreateEdit}
      />
    </Box>
  );
};