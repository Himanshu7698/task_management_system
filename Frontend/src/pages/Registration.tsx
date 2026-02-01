import { useMutation } from '@tanstack/react-query';
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SignupApi } from '../api';
import { toast } from 'sonner';
import type { AxiosError, AxiosResponse } from 'axios';
import type { SignupError, SignupFormValues, SignupResponse } from '../types';
import { useFormik } from 'formik';
import { RegisterSchema } from '../validations';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

export default function Registration() {
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
    const navigate = useNavigate();
    const { mutate, isPending } = useMutation<
        AxiosResponse<SignupResponse>,
        AxiosError<SignupError>,
        SignupFormValues
    >({
        mutationFn: SignupApi,
        onSuccess: ({ data }: AxiosResponse) => {
            toast.success(data?.message || "Signup in successfully");
            navigate("/login")
        },
        onError: ({ response }: AxiosError<{ message: string }>) => {
            toast.error(response?.data?.message || "Something went wrong.");
        }
    });

    const Formik = useFormik<SignupFormValues>({
        initialValues: {
            username: "",
            email: "",
            password: "",
            confirmPassword: ""
        },
        validationSchema: RegisterSchema,
        onSubmit: (values: SignupFormValues) => {
            mutate(values);
        }
    });

    const { handleBlur, handleChange, handleSubmit, values, errors, touched } = Formik

    return (
        <div className="container min-vh-100 d-flex align-items-center justify-content-center">
            <div className="row w-100 justify-content-center">
                <div className="col-12 col-sm-10 col-md-8 col-lg-5 col-xl-4 my-4">
                    <div className="card custom-card p-4 shadow">
                        <h2 className='text-primary text-center mb-3'>Task System Signup</h2>
                        <form onSubmit={handleSubmit}>
                            {/* User name */}
                            <div className="mb-3">
                                <label htmlFor="username" className='mb-1'>User Name</label>
                                <input
                                    id='username'
                                    type="text"
                                    name='username'
                                    value={values.username}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`form-control ${errors.username && touched.username ? 'border-danger' : ''}`}
                                    placeholder='Enter a user name'
                                />
                                {errors.username && touched.username && (
                                    <div className='text-danger'>{errors.username}</div>
                                )}
                            </div>

                            {/* Email */}
                            <div className="mb-3">
                                <label htmlFor="email" className='mb-1'>Email</label>
                                <input
                                    id='email'
                                    type="email"
                                    name='email'
                                    value={values.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className='form-control shadow-none'
                                    placeholder='Enter a email'
                                />
                                {errors.email && touched.email && (
                                    <div className='text-danger'>{errors.email}</div>
                                )}
                            </div>

                            {/* Password */}
                            <div className="mb-3">
                                <label htmlFor="password" className='mb-1'>Password</label>
                                <div className="input-group">
                                    <input
                                        id='password'
                                        type={`${showPassword ? 'text' : 'password'}`}
                                        name='password'
                                        value={values.password}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className='form-control shadow-none'
                                        placeholder='Enter a password'
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <FaEye /> : <FaEyeSlash />}
                                    </button>
                                </div>
                                {errors.password && touched.password && (
                                    <div className='text-danger'>{errors.password}</div>
                                )}
                            </div>

                            {/* Confirm password */}
                            <div className="mb-3">
                                <label htmlFor="confirmPassword" className='mb-1'>Confirm Password</label>
                                <div className="input-group">
                                    <input
                                        id='confirmPassword'
                                        type={`${showConfirmPassword ? 'text' : 'password'}`}
                                        name='confirmPassword'
                                        value={values.confirmPassword}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className='form-control shadow-none'
                                        placeholder='Enter a confirm password'
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
                                    </button>
                                </div>
                                {errors.confirmPassword && touched.confirmPassword && (
                                    <div className='text-danger'>{errors.confirmPassword}</div>
                                )}
                            </div>

                            <div>
                                <button type='submit' className='btn btn-primary w-100' disabled={isPending}>
                                    {isPending ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" />
                                            Signup in...
                                        </>
                                    ) : (
                                        "Signup"
                                    )}
                                </button>

                                <Link to="/login" className="btn btn-outline-secondary w-100 mt-2">
                                    Already have an account? Login
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
