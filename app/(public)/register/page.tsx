"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);
const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-10-7-10-7a18.1 18.1 0 013.25-4.47m.89-1.25L9.61 7.2m2.39-.23c1.47 0 2.87.58 3.92 1.63M12 4.41C5 4.41 2 12 2 12s3 7 10 7 10-7 10-7c-.01-.03-.02-.06-.03-.09M18.83 14.82L17 13.06m-5 4.86a3 3 0 01-4.24-4.24M1 1l22 22"></path></svg>
);


export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("Viewer"); 
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false); 
    const router = useRouter();

    const handleRegister = async () => {
        setMessage(""); 
        setIsSuccess(false);
        
        const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password, role }),
        });

        const data = await res.json();
        
        if (res.ok) {
            setIsSuccess(true);
            setMessage(`Registration successful! Now redirecting to Login...`);
            setTimeout(() => {
                router.push("/login"); 
            }, 1000);
        } else {
            setIsSuccess(false);
            setMessage(data.message || "Registration failed. Please try again.");
        }
    };

    const styles: { [key: string]: React.CSSProperties } = {
        container: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            backgroundColor: '#f4f7f9',
        },
        card: {
            width: '100%',
            maxWidth: '400px',
            padding: '40px',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
        },
        title: {
            color: '#007bff',
            marginBottom: '30px',
            fontSize: '1.8rem'
        },
        inputGroup: {
            marginBottom: '20px',
            position: 'relative',
        },
        input: {
            width: '100%',
            padding: '12px 15px',
            border: '1px solid #ced4da',
            borderRadius: '6px',
            fontSize: '1rem',
            transition: 'border-color 0.3s, box-shadow 0.3s',
            boxSizing: 'border-box',
        },
        passwordToggle: {
            position: 'absolute',
            right: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
            cursor: 'pointer',
            color: '#6c757d',
        },
        select: {
             width: '100%',
             padding: '12px 15px',
             border: '1px solid #ced4da',
             borderRadius: '6px',
             fontSize: '1rem',
             marginBottom: '20px',
             boxSizing: 'border-box',
        },
        registerButton: {
            width: '100%',
            padding: '12px 0',
            backgroundColor: '#28a745', 
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '1.1rem',
            cursor: 'pointer',
            marginTop: '10px',
            transition: 'background-color 0.3s',
        },
        loginRedirectButton: {
            width: '100%',
            padding: '12px 0',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '1.1rem',
            cursor: 'pointer',
            marginTop: '10px',
            transition: 'background-color 0.3s',
        },
        message: {
            marginTop: '20px', 
            padding: '10px',
            borderRadius: '6px',
            fontWeight: 'bold',
            fontSize: '0.95rem',
        }
    };


    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Register New Account</h1>
                
                <div style={styles.inputGroup}>
                    <input 
                        type="email" 
                        placeholder="Email (e.g., user@example.com)" 
                        value={email}
                        onChange={e => setEmail(e.target.value)} 
                        style={styles.input}
                    />
                </div>
                
                <div style={styles.inputGroup}>
                    <input 
                        type={showPassword ? "text" : "password"} 
                        placeholder="Password (e.g., SecureP@ss1)" 
                        value={password}
                        onChange={e => setPassword(e.target.value)} 
                        style={styles.input}
                    />
                    <span 
                        style={styles.passwordToggle} 
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </span>
                </div>

                <div style={styles.inputGroup}>
                    <select 
                        value={role}
                        onChange={e => setRole(e.target.value)} 
                        style={styles.select}
                    >
                        <option value="Viewer">Viewer</option>
                        <option value="Manager">Manager</option>
                        <option value="Admin">Admin</option>
                    </select>
                </div>
                
                <button 
                    onClick={handleRegister}
                    style={styles.registerButton as React.CSSProperties}
                >
                    Register Account
                </button>
                
                <button 
                    onClick={() => router.push('/login')}
                    style={styles.loginRedirectButton as React.CSSProperties}
                >
                    Already have an account? Log In
                </button>


                {message && (
                    <p 
                        style={{ 
                            ...styles.message, 
                            backgroundColor: isSuccess ? '#d4edda' : '#f8d7da',
                            color: isSuccess ? '#155724' : '#721c24',
                        }}
                    >
                        {message}
                    </p>
                )}

            </div>
        </div>
    );
}