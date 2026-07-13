import {Welcome} from "./components/Welcome.tsx"
import {Homepage} from "./components/Homepage.tsx"
import {useEffect} from "react"
import {useMaelink} from "./lib/index.ts"

export const App = () => {
  const isLoggedIn = useMaelink((state) => state.isLoggedIn);
  const loadCredentials = useMaelink((state) => state.loadCredentials);

  useEffect(() => {
    loadCredentials();
  }, [loadCredentials]);

  return (
    <div className="bg-taupe-300 dark:bg-taupe-900 w-full h-full flex flex-col justify-center items-center">
      {isLoggedIn ? <Homepage /> : <Welcome />}
    </div>
  )
}