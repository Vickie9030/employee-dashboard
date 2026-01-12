import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Profile from './components/UserProfile';
import { getAllEmployees, addEmployee, updateEmployee, deleteEmployee } from './database';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [currentTab, setCurrentTab] = useState('employees');
  const [employees, setEmployees] = useState([]);
  const [dbLoaded, setDbLoaded] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const savedUser = localStorage.getItem('user');
      const savedTab = localStorage.getItem('currentTab');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
        setIsLoggedIn(true);
      }
      if (savedTab) {
        setCurrentTab(savedTab);
      }

      // Load employees from database
      try {
        const dbEmployees = await getAllEmployees();
        setEmployees(dbEmployees);
      } catch (error) {
        console.error('Error loading employees from database:', error);
        // Fallback to localStorage if database fails
        const savedEmployees = localStorage.getItem('employees');
        if (savedEmployees) {
          setEmployees(JSON.parse(savedEmployees));
        }
      }
      setDbLoaded(true);
    };

    loadData();
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('currentTab', currentTab);
  }, [currentTab]);

  useEffect(() => {
    localStorage.setItem('employees', JSON.stringify(employees));
  }, [employees]);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setCurrentTab('employees');
    localStorage.removeItem('user');
    localStorage.removeItem('currentTab');
  };

  const handleUpdateProfile = (updatedUser) => {
    setUser(updatedUser);
  };

  const handleAddEmployee = async (employee) => {
    try {
      console.log('Adding employee:', employee);
      await addEmployee(employee);
      const updatedEmployees = await getAllEmployees();
      console.log('Updated employees after add:', updatedEmployees);
      setEmployees(updatedEmployees);
    } catch (error) {
      console.error('Error adding employee:', error);
      throw error;
    }
  };

  const handleUpdateEmployee = async (employee) => {
    try {
      await updateEmployee(employee);
      const updatedEmployees = await getAllEmployees();
      setEmployees(updatedEmployees);
    } catch (error) {
      console.error('Error updating employee:', error);
      throw error;
    }
  };

  const handleDeleteEmployee = async (id) => {
    try {
      await deleteEmployee(id);
      const updatedEmployees = await getAllEmployees();
      setEmployees(updatedEmployees);
    } catch (error) {
      console.error('Error deleting employee:', error);
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout
      user={user}
      onLogout={handleLogout}
      currentTab={currentTab}
      onTabChange={setCurrentTab}
    >
      {currentTab === 'employees' && <Dashboard user={user} employees={employees} onAddEmployee={handleAddEmployee} onUpdateEmployee={handleUpdateEmployee} onDeleteEmployee={handleDeleteEmployee} />}
      {currentTab === 'profile' && <Profile user={user} onUpdateProfile={handleUpdateProfile} />}
    </Layout>
  );
};

export default App;
