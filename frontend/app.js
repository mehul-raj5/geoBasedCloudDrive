const { useState, useEffect, useRef } = React;

const API_BASE = `/api`; 


const api = axios.create({
    baseURL: API_BASE
});


const Icons = {
    CloudUpload: () => <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>,
    File: () => <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    Download: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
    Trending: () => <svg className="w-5 h-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
    User: () => <svg className="w-5 h-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    Lock: () => <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
    Globe: () => <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    LogOut: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
    Trash: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
};

const AuthForm = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const formData = new FormData();
                formData.append('username', username);
                formData.append('password', password);
                
                const res = await api.post('/login', formData);
                onLogin(res.data.access_token, username);
            } else {
                await api.post('/register', { username, password });
                const loginData = new FormData();
                loginData.append('username', username);
                loginData.append('password', password);
                const res = await api.post('/login', loginData);
                onLogin(res.data.access_token, username);
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <div className="w-full max-w-md p-8 glass-card border border-slate-700/50 relative overflow-hidden group">
                {}
                <div className="absolute top-0 -left-4 w-24 h-24 bg-indigo-500 rounded-full mix-blend-screen filter blur-[40px] opacity-20"></div>
                <div className="absolute bottom-0 -right-4 w-32 h-32 bg-rose-500 rounded-full mix-blend-screen filter blur-[50px] opacity-20"></div>
                
                <h1 className="text-4xl outfit font-bold text-center mb-2 tracking-tight">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400">DistDrive</span>
                </h1>
                <p className="text-slate-400 text-center mb-8 outfit font-light">Geo-Distributed Intelligent Storage</p>
                
                {error && <div className="p-3 mb-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-lg text-center backdrop-blur-sm animation-float">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <input
                            type="text"
                            placeholder="Username"
                            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600 text-slate-200"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Password"
                            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600 text-slate-200"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-medium transition-all transform hover:scale-[1.02] shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {loading ? 'Processing...' : (isLogin ? 'Access Drive' : 'Create Node Profile')}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500 cursor-pointer hover:text-indigo-400 transition-colors" onClick={() => setIsLogin(!isLogin)}>
                    {isLogin ? "Need access? Initialize a new profile" : "Return to active node"}
                </p>
            </div>
        </div>
    );
};

const Dashboard = ({ token, username, onLogout }) => {
    const [files, setFiles] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [isPublicUpload, setIsPublicUpload] = useState(false);
    
    
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const loadData = async () => {
        try {
            const [fileRes, analyticsRes] = await Promise.all([
                api.get('/files'),
                api.get('/analytics').catch(() => ({ data: { analytics: [] } }))
            ]);
            setFiles(fileRes.data.files || []);
            setAnalytics(analyticsRes.data.analytics[0] || null);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('is_public', isPublicUpload);

        try {
            await api.post('/files/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            loadData();
        } catch (err) {
            alert('Upload failed: ' + (err.response?.data?.detail || err.message));
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = (fileId, filename) => {
        
        
        api.get(`/files/${fileId}/download`, { responseType: 'blob' })
            .then(response => {
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', filename);
                document.body.appendChild(link);
                link.click();
                link.remove();
            })
            .catch(e => alert("Download failed. Node might be unreachable."));
    };

    const handleDelete = async (fileId) => {
        if (!confirm("Are you sure you want to permanently delete this file?")) return;
        try {
            await api.delete(`/files/${fileId}`);
            loadData();
        } catch (err) {
            alert('Delete failed: ' + (err.response?.data?.detail || err.message));
        }
    };

    return (
        <div className="flex h-screen overflow-hidden text-slate-200">
            {}
            <aside className="w-72 border-r border-slate-800/80 bg-slate-900/60 backdrop-blur-xl p-6 flex flex-col hidden md:flex">
                <h1 className="text-3xl outfit font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500 mb-8 border-b border-slate-800 pb-4">DistDrive</h1>
                <nav className="flex-1 space-y-2">
                    <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium transition-all shadow-inner">
                        <Icons.File /> All Files
                    </a>
                </nav>
                <div className="mt-auto border-t border-slate-800 pt-6">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg">
                            {username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="text-sm font-medium">{username}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span> Active Node</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="flex items-center gap-2 text-sm text-slate-400 hover:text-rose-400 transition-colors px-2">
                        <Icons.LogOut /> Disconnect
                    </button>
                </div>
            </aside>

            {}
            <main className="flex-1 overflow-y-auto p-8 lg:p-12 relative">
                <div className="max-w-7xl mx-auto space-y-12">
                
                    {}
                    <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800/50">
                        <div>
                            <h2 className="text-3xl outfit font-medium">Distributed Storage Ring</h2>
                            <p className="text-slate-500 font-light mt-1">Data instantly routed and globally available.</p>
                        </div>
                        
                        {}
                        <div className="flex items-center gap-4">
                            <label className="flex items-center gap-2 text-sm text-slate-400">
                                <input type="checkbox" checked={isPublicUpload} onChange={(e) => setIsPublicUpload(e.target.checked)} className="rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-indigo-500 focus:ring-2 appearance-none w-4 h-4 checked:bg-indigo-500 transition-colors" />
                                Public Flag
                            </label>
                            <label className="relative cursor-pointer group">
                                <span className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${uploading ? 'bg-slate-700 text-slate-400 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] text-white'}`}>
                                    <Icons.CloudUpload />
                                    {uploading ? 'Synching...' : 'New File'}
                                </span>
                                <input type="file" className="hidden" disabled={uploading} onChange={handleFileUpload} />
                            </label>
                        </div>
                    </header>

                    {}
                    <div className="grid lg:grid-cols-3 gap-8">
                        
                        {}
                        <div className="lg:col-span-2 space-y-6">
                            <h3 className="text-xl outfit font-medium flex items-center gap-2 text-slate-300">
                                <Icons.File /> Accessible Global Files
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {files.length === 0 ? (
                                    <div className="sm:col-span-2 p-12 text-center text-slate-500 border border-slate-800 border-dashed rounded-2xl glass font-light">
                                        No files propagated to this node ring yet.
                                    </div>
                                ) : files.map(file => (
                                    <div key={file.file_id} className="glass-card p-5 group flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex-1 truncate">
                                                    <h4 className="font-medium text-slate-200 truncate pr-2">{file.filename}</h4>
                                                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                                        {file.is_public ? <span className="flex items-center gap-1"><Icons.Globe /> Public</span> : <span className="flex items-center gap-1 text-slate-500"><Icons.Lock /> Private</span>}
                                                        <span className="mx-1">•</span>
                                                        <span className="text-indigo-400 opacity-80">{file.owner}</span>
                                                    </p>
                                                </div>
                                                {file.owner === username && (
                                                    <button 
                                                        onClick={() => handleDelete(file.file_id)} 
                                                        className="text-slate-500 hover:text-rose-400 transition-colors p-1 flex-shrink-0"
                                                        title="Delete File"
                                                    >
                                                        <Icons.Trash />
                                                    </button>
                                                )}
                                            </div>
                                            <p className="text-[10px] text-slate-500 font-mono bg-slate-900/50 rounded px-2 py-1 inline-block border border-slate-800">
                                                Node Loc: {file.hosted_on_node}
                                            </p>
                                        </div>
                                        <button 
                                            onClick={() => handleDownload(file.file_id, file.filename)}
                                            className="mt-6 flex justify-center items-center gap-2 w-full py-2 rounded-lg bg-slate-800/80 hover:bg-indigo-600 border border-slate-700 transition-colors group-hover:border-indigo-500 text-sm font-medium"
                                        >
                                            <Icons.Download /> Initialize Fetch
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {}
                        <div className="space-y-6">
                            <h3 className="text-xl outfit font-medium flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-orange-400">
                                <svg className="w-5 h-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                Spark AI Intelligence
                            </h3>
                            
                            {analytics ? (
                                <div className="space-y-6">
                                    <div className="glass p-5 rounded-2xl border border-rose-500/20 shadow-[0_4px_30px_rgba(244,63,94,0.05)]">
                                        <h4 className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-4 pb-2 border-b border-slate-800">
                                            <Icons.Trending /> Global Trending Nodes
                                        </h4>
                                        <ul className="space-y-3">
                                            {analytics.global_trending?.length > 0 ? analytics.global_trending.map((item, i) => (
                                                <li key={i} className="flex justify-between items-center text-sm">
                                                    <span className="truncate text-slate-400 font-mono text-xs" title={`ID: ${item.file_id}`}>
                                                        {item.filename || item.file_id.substring(0,8)} <span className="opacity-50">(by {item.owner || "Unknown"})</span>
                                                    </span>
                                                    <span className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full text-xs font-medium border border-rose-500/30">
                                                        {item.access_count} Hits
                                                    </span>
                                                </li>
                                            )) : <p className="text-slate-500 text-xs">Insufficient analytic data</p>}
                                        </ul>
                                    </div>
                                    
                                    <div className="glass p-5 rounded-2xl border border-teal-500/20 shadow-[0_4px_30px_rgba(45,212,191,0.05)]">
                                        <h4 className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-4 pb-2 border-b border-slate-800">
                                            <Icons.User /> Your Access Patterns
                                        </h4>
                                        <ul className="space-y-3">
                                            {analytics.user_trending?.filter(x => x.username === username).length > 0 ? 
                                                analytics.user_trending.filter(x => x.username === username).map((item, i) => (
                                                <li key={i} className="flex justify-between items-center text-sm">
                                                    <span className="truncate text-slate-400 font-mono text-xs" title={`ID: ${item.file_id}`}>
                                                        {item.filename || item.file_id.substring(0,8)} <span className="opacity-50">(by {item.owner || "Unknown"})</span>
                                                    </span>
                                                    <span className="bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-full text-xs font-medium border border-teal-500/30">
                                                        {item.access_count} Accesses
                                                    </span>
                                                </li>
                                            )) : <p className="text-slate-500 text-xs">No active patterns detected for you</p>}
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <div className="glass p-6 rounded-2xl border border-slate-800 animate-pulse flex flex-col items-center justify-center min-h-[200px] text-slate-500 text-sm">
                                    <svg className="w-8 h-8 text-indigo-500/30 mb-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Aggregating Apache Spark Data...
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
};

const App = () => {
    const [token, setToken] = useState(localStorage.getItem('distdrive_token'));
    const [username, setUsername] = useState(localStorage.getItem('distdrive_user'));

    const handleLogin = (token, user) => {
        localStorage.setItem('distdrive_token', token);
        localStorage.setItem('distdrive_user', user);
        setToken(token);
        setUsername(user);
    };

    const handleLogout = () => {
        setToken(null);
        setUsername(null);
        localStorage.removeItem('distdrive_token');
        localStorage.removeItem('distdrive_user');
    };

    return token ? (
        <Dashboard token={token} username={username} onLogout={handleLogout} />
    ) : (
        <AuthForm onLogin={handleLogin} />
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
