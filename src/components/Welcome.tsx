import {Button} from "./Button.tsx"
import {AnimatedPancake} from "./Pancake.tsx"
import {Input} from "./Input.tsx"
import {useState} from "react"
import {toast} from "sonner"
import {useMaelink} from "../lib/index.ts";
import { z } from "zod";

const LoginFormSchema = z.object({
    url: z.url("Invalid server URL"),
    username: z.string().min(1, "Username required"),
    password: z.string().min(1, "Password required"),
});

const RegisterFormSchema = z.object({
    url: z.url("Invalid server URL"),
    username: z.string().min(1, "Username required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm password"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

export const Welcome = () => {
    const login = useMaelink((state) => state.login);
    const register = useMaelink((state) => state.register);
    const [isRegistering, setIsRegistering] = useState(false);
    
    const [url, setUrl] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    
    const handleLogin = () => {
        try {
            const formData = LoginFormSchema.parse({ url, username, password });
            toast.promise(login(formData.url, formData.username, formData.password), {
                loading: "Logging in...",
                success: "Login successful!",
                error: (err) => `Login failed: ${err.message}`
            })
        } catch (err) {
            if (err instanceof z.ZodError) {
                const firstError = err.issues[0];
                toast.error(`${firstError.path.join('.')}: ${firstError.message}`);
            } else {
                toast.error("Validation error");
            }
        }
    };

    const handleRegister = async () => {
        try {
            const formData = RegisterFormSchema.parse({ 
                url, 
                username, 
                password, 
                confirmPassword 
            });
            
            await toast.promise(
                register(formData.url, formData.username, formData.password),
                {
                    loading: "Creating account...",
                    success: "Account created! Please log in.",
                    error: (err) => `Registration failed: ${err.message}`
                }
            );
            
            // Reset form and switch to login
            setPassword("");
            setConfirmPassword("");
            setIsRegistering(false);
        } catch (err) {
            if (err instanceof z.ZodError) {
                const firstError = err.issues[0];
                toast.error(`${firstError.path.join('.')}: ${firstError.message}`);
            } else {
                toast.error("Validation error");
            }
        }
    };
    
    return (
        <div className="flex flex-col items-center justify-center gap-2 bg-white border border-stone-200 rounded-xl p-4 shadow-sm dark:bg-stone-900/50 dark:border-stone-800 w-full max-w-md">
            <h1 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-4">
                Welcome to <AnimatedPancake />!
            </h1>
            
            {!isRegistering ? (
                <>
                    <h2 className="text-lg font-medium text-stone-700 dark:text-stone-300 mb-4 w-full text-center">
                        Login
                    </h2>
                    <Input 
                        label="Maelink server URL" 
                        placeholder="https://maelink.example.dev"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full"
                    />
                    <Input 
                        label="Username" 
                        placeholder="johndoe"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full"
                    />
                    <Input 
                        label="Password" 
                        placeholder="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        type="password"
                        className="w-full"
                    />
                    <Button className="w-full text-white" onClick={handleLogin}>
                        Login
                    </Button>
                    <p className="text-stone-600 dark:text-stone-400 text-sm mt-4">
                        Don't have an account?{" "}
                        <button 
                            onClick={() => {
                                setIsRegistering(true);
                                setPassword("");
                            }}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                            Create one
                        </button>
                    </p>
                </>
            ) : (
                <>
                    <h2 className="text-lg font-medium text-stone-700 dark:text-stone-300 mb-4 w-full text-center">
                        Create Account
                    </h2>
                    <Input 
                        label="Maelink server URL" 
                        placeholder="https://maelink.example.dev"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full"
                    />
                    <Input 
                        label="Username" 
                        placeholder="johndoe"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full"
                    />
                    <Input 
                        label="Password" 
                        placeholder="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        type="password"
                        className="w-full"
                    />
                    <Input 
                        label="Confirm Password" 
                        placeholder="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        type="password"
                        className="w-full"
                    />
                    <div className="flex gap-2 w-full">
                        <Button className="flex-1 text-white" onClick={handleRegister}>
                            Create Account
                        </Button>
                        <Button 
                            className="flex-1 text-white bg-stone-600 hover:bg-stone-700" 
                            onClick={() => {
                                setIsRegistering(false);
                                setPassword("");
                                setConfirmPassword("");
                            }}
                        >
                            Back
                        </Button>
                    </div>
                    <p className="text-stone-600 dark:text-stone-400 text-sm mt-4">
                        Already have an account?{" "}
                        <button 
                            onClick={() => {
                                setIsRegistering(false);
                                setPassword("");
                                setConfirmPassword("");
                            }}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                            Login
                        </button>
                    </p>
                </>
            )}
        </div>
    )
}