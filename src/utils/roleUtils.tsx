import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import SettingsAccessibilityIcon from '@mui/icons-material/SettingsAccessibility';


export function mapRoleToIcon(role: string) {
    if(role === 'Admin') {
        return (<AdminPanelSettingsIcon />);
    }

    if(role === 'User') {
        return (<PeopleIcon />);
    }

    if(role === 'Teacher') {
        return (<SchoolIcon />);
    }

    return (<SettingsAccessibilityIcon />);
}