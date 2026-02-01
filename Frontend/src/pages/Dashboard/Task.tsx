import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FaEdit, FaPlus } from "react-icons/fa";
import { MdLogout } from "react-icons/md";
import { SiGoogledocs } from "react-icons/si";
import { TaskCreateApi, TaskDeleteApi, TaskListApi, TaskListByIdApi, TaskMultipleDeleteApi, TaskUpdateApi } from "../../api";
import { toast } from "sonner";
import { useFormik } from "formik";
import { CreateTaskSchema, UpdateTaskSchema } from "../../validations/index";
import type { TaskFormValues } from "../../types";
import Select from 'react-select'
import ReactPaginate from "react-paginate";
import { useNavigate } from "react-router-dom";
import { formatDateTimeLocal, formatToIST, isOverdue, priorityBadge, statusBadge } from "../../Helper";
import { FaTrashCan } from "react-icons/fa6";
import { BiSolidShow } from "react-icons/bi";
import { useGlobalLoader } from "../../store";

export default function Task() {
    const [page, setPage] = useState<number>(1);
    const [search, setSearch] = useState<string>("");
    const [totalPage, setTotalPage] = useState<number | undefined>(undefined);
    const [ListData, setListData] = useState<any[]>([]);
    const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
    const [showUpdateModal, setShowUpdateModal] = useState<boolean>(false);
    const [debouncedSearch, setDebouncedSearch] = useState<string>("");
    const navigate = useNavigate();
    const [selectedId, setSelectedId] = useState<string>("");
    const [showViewModal, setShowViewModal] = useState<boolean>(false);
    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
    const setIsGlobalLoading = useGlobalLoader((state) => state.setIsLoading);
    const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");

    const isDataAvailable = ListData && ListData.length > 0;

    const handleLogout = () => {
        localStorage.removeItem("token");
        toast.success("Logout successfully");
        navigate("/login");
    };

    const statusOptions = [
        { value: "pending", label: "Pending" },
        { value: "completed", label: "Completed" }
    ];

    const priorityOptions = [
        { value: "low", label: "Low" },
        { value: "medium", label: "Medium" },
        { value: "high", label: "Heigh" }
    ]

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["get-task", page, debouncedSearch],
        queryFn: TaskListApi,
        enabled: false
    });

    useEffect(() => {
        if (data) {
            setTotalPage(data?.data?.totalPages);
            setListData(data?.data?.data);
        }
    }, [data])

    useEffect(() => {
        refetch();
    }, [page, debouncedSearch]);

    useEffect(() => {
        if (totalPage && page > totalPage) {
            setPage(totalPage);
        }
    }, [totalPage]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (debouncedSearch !== search) {
                setDebouncedSearch(search);
                if (page !== 1) {
                    setPage(1);
                }
            }
        }, 700);
        return () => {
            clearTimeout(handler);
        };
    }, [search]);

    const { data: viewData, refetch: refetchTaskView, isFetching: viewTaskLoading } = useQuery({
        queryKey: ["get-task-by-id", selectedId],
        queryFn: () => TaskListByIdApi(selectedId),
        enabled: false
    });

    const ViewTaskDetails = viewData?.data?.data;

    useEffect(() => {
        setIsGlobalLoading(viewTaskLoading);
    }, [viewTaskLoading]);

    // Delete-api
    const { mutate: deleteTask, isPending: deletingTask } = useMutation({
        mutationFn: TaskDeleteApi,
        onSuccess: (res) => {
            toast.success(res?.data?.message || "Task deleted successfully");
            refetch();
            setShowDeleteModal(false);
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to delete Task");
            setShowDeleteModal(false);
        }
    });

    const { mutate } = useMutation({
        mutationFn: TaskCreateApi,
        onSuccess: (res: any) => {
            toast.success(res.data.message || "Task create successfully");
            refetch();
            setShowCreateModal(false);
            resetCreateForm();
        },
        onError: (err: any) => {
            toast.error(err.response.data.message || "Failed to task create");
            setShowCreateModal(false)
            resetCreateForm()
        }
    });

    const CreateFormik = useFormik<TaskFormValues>({
        initialValues: {
            title: "",
            description: "",
            status: "pending",
            priority: "low",
            dueTime: "",
        },
        validationSchema: CreateTaskSchema,
        onSubmit: (values: TaskFormValues) => {
            console.log(values)
            mutate(values);
        }
    });

    const {
        handleSubmit: handleCreateSubmit,
        handleChange: handleCreateChange,
        setFieldValue: createSetFieldValue,
        setFieldTouched: createSetFieldTouched,
        values: createValues,
        handleBlur: handleCreateBlur,
        errors: createErrors,
        touched: createTouched,
        resetForm: resetCreateForm,
        isSubmitting: isCreateSubmitting
    } = CreateFormik;

    const { mutate: UpdateTaskApi } = useMutation({
        mutationFn: (data: { id: string; body: TaskFormValues }) => TaskUpdateApi(data.id, data.body),
        onSuccess: (res: any) => {
            toast.success(res.data.message || "Task update successfully");
            refetch();
            setShowUpdateModal(false)
            resetCreateForm();
        },
        onError: (err: any) => {
            toast.error(err.response.data.message || "Failed to task update");
            setShowUpdateModal(false)
            resetCreateForm()
        }
    });

    const updateFormik = useFormik<TaskFormValues>({
        initialValues: {
            title: ViewTaskDetails?.title || "",
            description: ViewTaskDetails?.description || "",
            status: ViewTaskDetails?.status || "pending",
            priority: ViewTaskDetails?.priority || "low",
            dueTime: ViewTaskDetails?.dueTime
                ? formatDateTimeLocal(ViewTaskDetails.dueTime)
                : "",
        },
        enableReinitialize: true,
        validationSchema: UpdateTaskSchema,
        onSubmit: (values: TaskFormValues) => {
            UpdateTaskApi({
                id: selectedId,
                body: values,
            });
        }
    });

    const {
        handleSubmit: handleUpdateSubmit,
        handleChange: handleUpdateChange,
        handleBlur: handleUpdateBlur,
        setFieldValue: updateSetFieldValue,
        setFieldTouched: updateSetFieldTouched,
        values: updateValues,
        errors: updateErrors,
        touched: updateTouched,
        resetForm: resetUpdateForm,
        isSubmitting: isUpdateSubmitting
    } = updateFormik;

    const { mutate: MultipleDeleteApi } = useMutation({
        mutationFn: TaskMultipleDeleteApi,
        onSuccess: (res: any) => {
            toast.success(res?.data?.message || "Selected tasks deleted successfully");
            setSelectedTasks([]);
            refetch();
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || "Failed to delete tasks");
        }
    });


    const handleSelectTask = (taskId: string) => {
        setSelectedTasks((prev) =>
            prev.includes(taskId)
                ? prev.filter(id => id !== taskId)
                : [...prev, taskId]
        );
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            const allIds = ListData.map((task: any) => task._id);
            setSelectedTasks(allIds);
        } else {
            setSelectedTasks([]);
        }
    };

    const filteredTasks = ListData.filter((task) => {
        const statusMatch = statusFilter === "all" || task.status === statusFilter;

        const priorityMatch = priorityFilter === "all" || task.priority === priorityFilter;

        return statusMatch && priorityMatch;
    });

    return (
        <>
            <div className="dashboard-header py-4 bg-primary text-white mb-4 shadow-sm">
                {/* Header */}
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <h1 className="h4 mb-0 fw-bold">
                            <SiGoogledocs /> Task Dashboard
                        </h1>
                        <button onClick={handleLogout} className="btn btn-light d-flex align-items-center">
                            <MdLogout className="me-1" />
                            Logout
                        </button>
                    </div>
                    <div className="mt-3 row g-2">
                        <div className="col-md-8">
                            <input
                                type="search"
                                className="form-control form-control-md"
                                placeholder="Search task..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="col-md-2">
                            <button
                                className="btn btn-danger btn-md w-100"
                                disabled={selectedTasks.length === 0}
                                onClick={() => MultipleDeleteApi({ taskIds: selectedTasks })}
                            >
                                <FaTrashCan /> Delete Selected ({selectedTasks.length})
                            </button>
                        </div>

                        <div className="col-md-2">
                            <button
                                className="btn btn-success btn-md w-100"
                                onClick={() => setShowCreateModal(true)}
                            >
                                <FaPlus /> Create
                            </button>
                        </div>

                        <div className="col-md-2">
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>

                        <div className="col-md-2">
                            <select
                                className="form-select"
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                            >
                                <option value="all">All Priority</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="container">
                <h4 className="mb-3 text-secondary">
                    Your Task: {ListData.length}
                </h4>
                <div className="card shadow-sm border-0 p-3">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>
                                        <input
                                            type="checkbox"
                                            onChange={handleSelectAll}
                                            checked={selectedTasks.length === ListData.length && ListData.length > 0}
                                        />
                                    </th>
                                    <th className="text-nowrap">Sr no</th>
                                    <th>Title</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th className="text-center" style={{ width: "150px" }}>Created At</th>
                                    <th className="text-center" style={{ width: "150px" }}>Actions</th>
                                </tr>
                            </thead>

                            {!isLoading && isDataAvailable ? (
                                <tbody>
                                    {filteredTasks.map((item: any, i: number) => (
                                        <tr key={i}>
                                            <td>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedTasks.includes(item._id)}
                                                    onChange={() => handleSelectTask(item._id)}
                                                />
                                            </td>
                                            <td>{i + 1 + (page - 1) * 10}</td>
                                            <td>{item?.title || "-"}</td>
                                            <td>
                                                {item?.description
                                                    ? item.description.length > 50
                                                        ? item.description.slice(0, 50) + "..."
                                                        : item.description
                                                    : "-"}
                                            </td>
                                            <td className={`fw-semibold ${item?.status === 'pending' ? 'text-warning' : 'text-success'}`}>{item?.status || "-"}</td >
                                            <td className="text-center">{formatToIST(item?.createdAt)}</td>
                                            <td>
                                                <div className="my-2 d-flex justify-content-center align-items-center flex-grow-1">
                                                    <button className="bg-transparent border-0 p-0"
                                                        onClick={() => {
                                                            setShowViewModal(true),
                                                                setSelectedId(item._id),
                                                                setIsGlobalLoading(true)
                                                            setTimeout(() => {
                                                                refetchTaskView();
                                                            }, 0);
                                                        }}
                                                    >
                                                        <BiSolidShow className="h5 text-success mb-0 cursor-pointer" />
                                                    </button>
                                                    <button className="bg-transparent border-0 p-0 mx-3">
                                                        <FaEdit className="h5 text-primary mb-0 cursor-pointer"
                                                            onClick={() => {
                                                                setIsGlobalLoading(true)
                                                                setSelectedId(item._id),
                                                                    setShowUpdateModal(true)
                                                                setTimeout(() => {
                                                                    refetchTaskView();
                                                                }, 0);
                                                            }}
                                                        />
                                                    </button>
                                                    <button className="bg-transparent border-0 p-0">
                                                        <FaTrashCan
                                                            onClick={() => {
                                                                setSelectedId(item._id);
                                                                setShowDeleteModal(true);
                                                            }}
                                                            className="h6 text-danger mb-0 cursor-pointer" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            ) : null}
                        </table>
                        {(isLoading || !isDataAvailable) && (
                            <div className="p-5 text-center">
                                {isLoading ? (
                                    <>
                                        <i className="fa fa-spinner fa-spin fa-3x" style={{ color: "#0d6efd" }}></i>
                                        <p className="mt-3 text-muted">Loading Task data...</p>
                                    </>
                                ) : (
                                    <div className="text-center text-muted py-4 fs-5">
                                        No Task found.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pagination */}
                {totalPage ? (
                    <div className="d-flex justify-content-center mt-4">
                        <ReactPaginate
                            breakLabel="..."
                            nextLabel="Next ›"
                            previousLabel="‹ Prev"
                            pageCount={totalPage}
                            forcePage={page - 1}
                            onPageChange={(pageClicked) => setPage(pageClicked.selected + 1)}
                            containerClassName="pagination d-flex justify-content-center flex-wrap"
                            pageClassName="page-item"
                            pageLinkClassName="page-link mx-1 mb-2 shadow-none"
                            previousClassName="page-item me-1"
                            nextClassName="page-item ms-1"
                            previousLinkClassName="page-link shadow-none"
                            nextLinkClassName="page-link shadow-none"
                            activeClassName="active"
                            disabledClassName="disabled"
                            marginPagesDisplayed={1}
                            pageRangeDisplayed={2}
                        />
                    </div>
                ) : null}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            {/* header */}
                            <div className="modal-header">
                                <h5 className="modal-title">Create New Task</h5>
                                <button
                                    type="button"
                                    className="btn-close shadow-none"
                                    onClick={() => { setShowCreateModal(false), resetCreateForm() }}
                                ></button>
                            </div>

                            {/* body */}
                            <div className="modal-body">
                                <form onSubmit={handleCreateSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="title" className="mb-1">Title</label>
                                        <input
                                            id="title"
                                            type="text"
                                            name="title"
                                            value={createValues.title}
                                            onChange={handleCreateChange}
                                            onBlur={handleCreateBlur}
                                            className={`form-control ${createTouched.title && createErrors.title ? "border-danger" : ""}`}
                                            placeholder="Enter a title"
                                        />
                                        {createErrors.title && createTouched.title && (
                                            <div className='text-danger'>{createErrors.title}</div>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="description" className="mb-1">Description</label>
                                        <textarea
                                            id="description"
                                            name="description"
                                            value={createValues.description}
                                            onChange={handleCreateChange}
                                            onBlur={handleCreateBlur}
                                            className={`form-control shadow-none ${createTouched.description && createErrors.description ? "border-danger" : ""}`}
                                            placeholder="Enter a description"
                                        ></textarea>
                                        {createErrors.description && createTouched.description && (
                                            <div className='text-danger'>{createErrors.description}</div>
                                        )}
                                    </div>

                                    <div className='mb-3'>
                                        <label className='mb-1'>Status</label>
                                        <Select
                                            options={statusOptions}
                                            value={statusOptions.find(opt => opt.value === createValues.status)}
                                            onChange={(option) => {
                                                createSetFieldValue("status", option?.value);
                                            }}
                                            onBlur={() => createSetFieldTouched("status", true)}
                                        />
                                    </div>

                                    <div className='mb-3'>
                                        <label className='mb-1'>Priority</label>
                                        <Select
                                            options={priorityOptions}
                                            value={priorityOptions.find(opt => opt.value === createValues.priority)}
                                            onChange={(option) => {
                                                createSetFieldValue("priority", option?.value);
                                            }}
                                            onBlur={() => createSetFieldTouched("priority", true)}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="dueTime" className="mb-1">Due Time</label>
                                        <input
                                            id="dueTime"
                                            name="dueTime"
                                            type="datetime-local"
                                            value={createValues.dueTime}
                                            onChange={handleCreateChange}
                                            onBlur={handleCreateBlur}
                                            className={`form-control shadow-none ${createTouched.dueTime && createErrors.dueTime ? "border-danger" : ""}`}
                                        />
                                        {createErrors.dueTime && createTouched.dueTime && (
                                            <div className='text-danger'>{createErrors.dueTime}</div>
                                        )}
                                    </div>

                                    <div className='mt-4 d-flex justify-content-end'>
                                        <button
                                            type='button'
                                            className='btn btn-secondary me-2'
                                            onClick={() => { setShowCreateModal(false), resetCreateForm() }}
                                        >
                                            Cancel
                                        </button>
                                        <button type='submit' className='btn btn-primary' disabled={isCreateSubmitting}>
                                            {isCreateSubmitting ? (
                                                <><span className="spinner-border spinner-border-sm me-2"></span>Submitting...</>
                                            ) : "Submit"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div >
                </div >
            )
            }

            {/* Update Modal */}
            {showUpdateModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            {/* header */}
                            <div className="modal-header">
                                <h5 className="modal-title">Update Task</h5>
                                <button
                                    type="button"
                                    className="btn-close shadow-none"
                                    onClick={() => { setShowUpdateModal(false), resetUpdateForm() }}
                                ></button>
                            </div>

                            {/* body */}
                            <div className="modal-body">
                                <form onSubmit={handleUpdateSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="title" className="mb-1">Title</label>
                                        <input
                                            id="title"
                                            type="text"
                                            name="title"
                                            value={updateValues.title}
                                            onChange={handleUpdateChange}
                                            onBlur={handleUpdateBlur}
                                            className={`form-control ${updateTouched.title && updateErrors.title ? "border-danger" : ""}`}
                                            placeholder="Enter a title"
                                        />
                                        {updateErrors.title && updateTouched.title && (
                                            <div className='text-danger'>{updateErrors.title}</div>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="description" className="mb-1">Description</label>
                                        <textarea
                                            id="description"
                                            name="description"
                                            value={updateValues.description}
                                            onChange={handleUpdateChange}
                                            onBlur={handleUpdateBlur}
                                            className={`form-control shadow-none ${updateTouched.description && updateErrors.description ? "border-danger" : ""}`}
                                            placeholder="Enter a description"
                                        ></textarea>
                                        {updateErrors.description && updateTouched.description && (
                                            <div className='text-danger'>{updateErrors.description}</div>
                                        )}
                                    </div>

                                    <div className='mb-3'>
                                        <label className='mb-1'>Status</label>
                                        <Select
                                            options={statusOptions}
                                            value={statusOptions.find(opt => opt.value === updateValues.status)}
                                            onChange={(option) => {
                                                updateSetFieldValue("status", option?.value);
                                            }}
                                            onBlur={() => updateSetFieldTouched("status", true)}
                                        />
                                    </div>

                                    <div className='mb-3'>
                                        <label className='mb-1'>Priority</label>
                                        <Select
                                            options={priorityOptions}
                                            value={priorityOptions.find(opt => opt.value === createValues.priority)}
                                            onChange={(option) => {
                                                createSetFieldValue("priority", option?.value);
                                            }}
                                            onBlur={() => createSetFieldTouched("priority", true)}
                                        />
                                    </div>

                                    <div className='mb-3'>
                                        <label className='mb-1'>Priority</label>
                                        <input
                                            id="dueTime"
                                            name="dueTime"
                                            type="datetime-local"
                                            value={updateValues.dueTime}
                                            onChange={handleUpdateChange}
                                            onBlur={handleUpdateBlur}
                                            className={`form-control shadow-none ${updateTouched.dueTime && updateErrors.dueTime ? "border-danger" : ""}`}
                                        />
                                        {updateErrors.dueTime && updateTouched.dueTime && (
                                            <div className='text-danger'>{updateErrors.dueTime}</div>
                                        )}
                                    </div>

                                    <div className='mt-4 d-flex justify-content-end'>
                                        <button
                                            type='button'
                                            className='btn btn-secondary me-2'
                                            onClick={() => { setShowUpdateModal(false), resetUpdateForm() }}
                                        >
                                            Cancel
                                        </button>
                                        <button type='submit' className='btn btn-primary' disabled={isUpdateSubmitting}>
                                            {isUpdateSubmitting ? (
                                                <><span className="spinner-border spinner-border-sm me-2"></span>Save...</>
                                            ) : "Save"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div >
                </div >
            )
            }

            {/* View Modal */}
            {showViewModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            {/* Header */}
                            <div className="modal-header">
                                <h5 className="modal-title">Task Details</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowViewModal(false)}
                                />
                            </div>

                            {/* Body */}
                            <div className="modal-body">
                                {viewTaskLoading ? (
                                    <div className="text-center py-4">
                                        <span className="spinner-border text-primary" />
                                    </div>
                                ) : (
                                    <div className="row g-3">
                                        {/* Title */}
                                        <div className="col-sm-6">
                                            <strong>Title</strong>
                                            <p className="mb-1">{ViewTaskDetails?.title || "-"}</p>
                                        </div>

                                        {/* Priority */}
                                        <div className="col-sm-6">
                                            <strong>Priority</strong>
                                            <p className="mb-1">
                                                <span className={`badge ${priorityBadge(ViewTaskDetails?.priority)}`}>
                                                    {ViewTaskDetails?.priority || "-"}
                                                </span>
                                            </p>
                                        </div>

                                        {/* Status */}
                                        <div className="col-sm-6">
                                            <strong>Status</strong>
                                            <p className="mb-1">
                                                <span className={`badge ${statusBadge(ViewTaskDetails?.status)}`}>
                                                    {ViewTaskDetails?.status || "-"}
                                                </span>
                                            </p>
                                        </div>

                                        {/* Due Time */}
                                        <div className="col-sm-6">
                                            <strong>Due Time</strong>
                                            <p
                                                className={`mb-1 ${isOverdue(ViewTaskDetails?.dueTime)
                                                    ? "text-danger fw-bold"
                                                    : ""
                                                    }`}
                                            >
                                                {formatToIST(ViewTaskDetails?.dueTime)}
                                                {isOverdue(ViewTaskDetails?.dueTime) && " (Overdue)"}
                                            </p>
                                        </div>

                                        {/* Description */}
                                        <div className="col-sm-12">
                                            <strong>Description</strong>
                                            <div
                                                className="border rounded p-2 mt-1"
                                                style={{
                                                    maxHeight: "120px",
                                                    overflowY: "auto",
                                                    whiteSpace: "pre-wrap",
                                                    wordBreak: "break-word",
                                                }}
                                            >
                                                {ViewTaskDetails?.description || "-"}
                                            </div>
                                        </div>

                                        {/* Created At */}
                                        <div className="col-sm-6">
                                            <strong>Created At</strong>
                                            <p className="mb-1">
                                                {formatToIST(ViewTaskDetails?.createdAt)}
                                            </p>
                                        </div>

                                        {/* Updated At */}
                                        <div className="col-sm-6">
                                            <strong>Updated At</strong>
                                            <p className="mb-1">
                                                {formatToIST(ViewTaskDetails?.updatedAt)}
                                            </p>
                                        </div>

                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="modal-footer">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowViewModal(false)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete modal */}
            {showDeleteModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            {/* Header */}
                            <div className="modal-header">
                                <h5 className="modal-title text-danger">
                                    Delete Task
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowDeleteModal(false)}
                                />
                            </div>

                            {/* Body */}
                            <div className="modal-body text-center">
                                <p className="mb-2 fw-semibold">
                                    Are you sure you want to delete this task?
                                </p>
                                <p className="text-muted mb-0">
                                    This action cannot be undone.
                                </p>
                            </div>

                            {/* Footer */}
                            <div className="modal-footer justify-content-end">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowDeleteModal(false)}
                                    disabled={deletingTask}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="btn btn-danger"
                                    disabled={deletingTask}
                                    onClick={() => deleteTask(selectedId)}
                                >
                                    {deletingTask ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Deleting...
                                        </>
                                    ) : (
                                        "Yes, Delete"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
