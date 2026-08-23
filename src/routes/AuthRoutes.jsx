import { Routes, Route } from 'react-router-dom';
import Login from '../pages/authentication/login';
import ForgetPass from '../pages/authentication/ForgetPass';
import OnboardCompany from '../pages/authentication/OnboardCompany';

export default function AppRoutes() {
    
    return (
        <Routes>
            <Route path="/" element={<Login />}/>
            <Route path="/forget-password" element={<ForgetPass />}/>
            <Route path="/onboard-company" element={<OnboardCompany />}/>
            <Route path="/*" element={<Login />} />
        </Routes>
    );
}