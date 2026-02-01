import { useFormik } from 'formik'
import { useState } from 'react'
import type { LoginError, LoginFormValues, LoginResponse } from '../types'
import { LoginSchema } from '../validations'
import { useMutation } from '@tanstack/react-query'
import { LoginApi } from '../api'
import { toast } from 'sonner'
import type { AxiosError, AxiosResponse } from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'

export default function Login() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const { mutate, isPending } = useMutation<
        AxiosResponse<LoginResponse>,
        AxiosError<LoginError>,
        LoginFormValues
    >({
        mutationFn: LoginApi,
        onSuccess: ({ data }) => {
            console.log(data)
            if (data?.token) {
                localStorage.setItem("token", data.token);
            }
            navigate("/");
            toast.success(data?.message || "Logged in successfully");
        },
        onError: ({ response }) => {
            toast.error(response?.data?.message || "Something went wrong.");
        },
    });

    const Formik = useFormik<LoginFormValues>({
        initialValues: {
            email: "",
            password: "",
        },
        validationSchema: LoginSchema,
        onSubmit: (values: LoginFormValues) => {
            mutate(values);
        }
    });

    const { handleSubmit, handleChange, values, handleBlur, errors, touched } = Formik


    return (
        <div className="container min-vh-100 d-flex align-items-center justify-content-center">
            <div className="row w-100 justify-content-center">
                <div className="col-12 col-sm-10 col-md-8 col-lg-5 col-xl-4 my-4">
                    <div className="card custom-card p-4 shadow">
                        <h2 className="card-title text-center text-primary mb-3">
                            Task System Login
                        </h2>
                        <form onSubmit={handleSubmit}>
                            {/* Email */}
                            <div className='mb-2'>
                                <label htmlFor='email' className='mb-1'>Email</label>
                                <input
                                    id='email'
                                    type="text"
                                    name='email'
                                    className={`form-control ${errors.email && touched.email ? 'border-danger' : ''}`}
                                    value={values.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder='Enter a email'
                                />
                                {errors.email && touched.email && (
                                    <div className='text-danger'>{errors.email}</div>
                                )}
                            </div>

                            {/* Password */}
                            <div className='mb-2'>
                                <label htmlFor='password' className='mb-1'>Password</label>
                                <div className="input-group">
                                    <input
                                        id='password'
                                        type={`${showPassword ? 'text' : 'password'}`}
                                        name='password'
                                        className={`form-control ${errors.password && touched.password ? 'border-danger' : ''}`}
                                        value={values.password}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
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

                            <div>
                                <button type='submit' className='btn btn-primary w-100' disabled={isPending}>
                                    {isPending ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" />
                                            Login in...
                                        </>
                                    ) : (
                                        "Login"
                                    )}
                                </button>

                                <Link
                                    to="/signup"
                                    className="btn btn-outline-success mt-2 w-100"
                                >
                                    Create New Account
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div >
    )
}

