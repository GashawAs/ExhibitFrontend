import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios, { AxiosError } from 'axios';

interface UserProfile {
    id?: string;
    name: string;
    username: string;
    email: string;
    gender: string;
    phonenumber: string;
    address: string;
    status: string;
    role: string;
    createdDate: string;
    imageFileName?: string;
    imageBase64?: string;
}

const API_BASE_URL = "http://localhost:9191";

const ProfilePage: React.FC = () => {
    const [profileInfo, setProfileInfo] = useState<UserProfile>({
        name: '',
        username: '',
        email: '',
        gender: '',
        phonenumber: '',
        address: '',
        status: '',
        role: '',
        createdDate: ''
    });
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchProfileInfo();
    }, []);

    const fetchProfileInfo = async () => {
        try {
            setLoading(true);
            setError('');
            
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            console.log("profile token:",token)

            const response:any = await axios.get(`${API_BASE_URL}/adminuser/get-profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const userData = response.data.ourUsers || response.data.User || response.data;
            setProfileInfo({
                id: userData.id,
                name: userData.name,
                username: userData.username,
                email: userData.email,
                gender: userData.gender,
                phonenumber: userData.phonenumber,
                address: userData.address,
                status: userData.status,
                role: userData.role,
                createdDate: userData.createdDate,
                imageFileName: userData.imageFileName,
                imageBase64: userData.imageBase64
            });
        } catch (error) {
            const axiosError = error as AxiosError;
            console.error('Error fetching profile information:', axiosError);
            
            if (axiosError.response?.status === 401) {
                navigate('/login');
            } else {
                setError(axiosError.response?.data?.message || 'Failed to load profile information');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh'
            }}>
                <p style={{ fontSize: '18px' }}>Loading profile information...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{
                padding: '20px',
                textAlign: 'center',
                marginTop: '50px'
            }}>
                <p style={{ 
                    color: '#d32f2f',
                    fontSize: '18px',
                    marginBottom: '20px'
                }}>{error}</p>
                <button 
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#1976d2',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '16px'
                    }}
                    onClick={fetchProfileInfo}
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div style={{
            maxWidth: '800px',
            margin: '0 auto',
            padding: '20px',
            fontFamily: 'Arial, sans-serif'
        }}>      
            <div style={{
                backgroundColor: '#f5f5f5',
                borderRadius: '8px',
                padding: '20px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                
                <h1 style={{
                    color: '#12314d',
                    borderBottom: '1px solid #ddd',
                    paddingBottom: '10px',
                    marginBottom: '20px'
                }}>Profile Information</h1>
                
                <div style={{ display: 'flex', gap: '30px' }}>
                    {/* Profile Image */}
                    <div style={{ flex: '0 0 200px' }}>
                        {profileInfo.imageBase64 ? (
                            <img 
                                src={profileInfo.imageBase64} 
                                alt="Profile" 
                                style={{
                                    width: '200px',
                                    height: '200px',
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                    border: '3px solid #1976d2'
                                }}
                            />
                        ) : (
                            <div style={{
                                width: '200px',
                                height: '200px',
                                borderRadius: '50%',
                                backgroundColor: '#e0e0e0',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                border: '3px solid #1976d2'
                            }}>
                                <span style={{ fontSize: '60px', color: '#666' }}>
                                    {profileInfo.name.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Profile Details */}
                    <div style={{ flex: '1' }}>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Name:</span>
                            <span style={{ color: '#333' }}>{profileInfo.name}</span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Username:</span>
                            <span style={{ color: '#333' }}>{profileInfo.username}</span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Email:</span>
                            <span style={{ color: '#333' }}>{profileInfo.email}</span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Gender:</span>
                            <span style={{ color: '#333' }}>{profileInfo.gender}</span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Phone Number:</span>
                            <span style={{ color: '#333' }}>{profileInfo.phonenumber}</span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Address:</span>
                            <span style={{ color: '#333' }}>{profileInfo.address}</span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Status:</span>
                            <span style={{
                                color: profileInfo.status === 'active' ? '#2e7d32' : '#d32f2f',
                                fontWeight: 'bold'
                            }}>
                                {profileInfo.status}
                            </span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Role:</span>
                            <span style={{
                                color: profileInfo.role === 'admin' ? '#1976d2' : '#666',
                                fontWeight: 'bold',
                                textTransform: 'capitalize'
                            }}>
                                {profileInfo.role}
                            </span>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#555'
                            }}>Member Since:</span>
                            <span style={{ color: '#333' }}>
                                {new Date(profileInfo.createdDate).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>

               <div style={{ marginTop: '30px', textAlign: 'right' }}>
                    <Link 
                        to={`/update-user/${profileInfo.id}`} 
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#12314d',
                            color: '#e8cd89',
                            textDecoration: 'none',
                            borderRadius: '4px',
                            fontWeight: 'bold',
                            display: 'inline-block',
                        }}
                    >
                        Edit Profile
                    </Link>
                </div>
               
            </div>
        </div>
    );

};

export default ProfilePage;