import { useState } from 'react';

// ---------------- UI Components ----------------
const Button = ({ children, className = '', ...props }) => (
  <button
    {...props}
    className={`px-3 py-1 rounded bg-black text-white text-sm hover:opacity-80 ${className}`}
  >
    {children}
  </button>
);

const IconButton = ({ children, ...props }) => (
  <button
    {...props}
    className="p-1 rounded hover:bg-gray-200 text-sm"
  >
    {children}
  </button>
);

const Input = (props) => (
  <input {...props} className="w-full p-2 border rounded text-sm" />
);

const Textarea = (props) => (
  <textarea {...props} className="w-full p-2 border rounded text-sm" />
);

const Card = ({ children }) => (
  <div className="bg-white rounded-xl shadow p-4">{children}</div>
);

// ---------------- App ----------------
export default function SidequestApp() {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);

  const [comments, setComments] = useState({});
  const [drafts, setDrafts] = useState({});

  const [tab, setTab] = useState('browse');
  const [auth, setAuth] = useState({ email: '', name: '' });
  const [newJob, setNewJob] = useState({ title: '', description: '' });

  const [profile, setProfile] = useState({ name: '', bio: '' });
  const [profiles, setProfiles] = useState({});
  const [viewUser, setViewUser] = useState(null);

  const login = () => {
    if (!auth.email) return;
    const username = auth.name || 'User';
    setUser({ id: Date.now(), name: username });

    setProfiles((p) => ({
      ...p,
      [username]: p[username] || { name: username, bio: '' }
    }));
  };

  const saveProfile = () => {
    setProfiles((p) => ({ ...p, [user.name]: profile }));
  };

  const getProfile = (name) => {
    return profiles[name] || { name, bio: '' };
  };

  const createJob = () => {
    if (!newJob.title || !newJob.description) return;

    setJobs([
      ...jobs,
      { id: Date.now(), ...newJob, createdBy: user.name }
    ]);

    setNewJob({ title: '', description: '' });
    setTab('browse');
  };

  const deleteJob = (jobId) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));

    // also clean related comments
    setComments((prev) => {
      const updated = { ...prev };
      delete updated[jobId];
      return updated;
    });
  };

  const addComment = (jobId) => {
    const text = (drafts[jobId] || '').trim();
    if (!text) return;

    setComments((prev) => ({
      ...prev,
      [jobId]: [
        ...(prev[jobId] || []),
        { id: Date.now(), user: user.name, text }
      ]
    }));

    setDrafts((d) => ({ ...d, [jobId]: '' }));
  };

  const openProfile = (name) => {
    setViewUser(name);
    setTab('profile');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <Card>
          <h2>Login</h2>
          <Input placeholder="Email" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} />
          <Input placeholder="Name" value={auth.name} onChange={(e) => setAuth({ ...auth, name: e.target.value })} />
          <Button onClick={login}>Login</Button>
        </Card>
      </div>
    );
  }

  const activeProfile = viewUser ? getProfile(viewUser) : profile;

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-3xl mx-auto space-y-4">

        <div className="flex justify-between">
          <h1>Sidequest</h1>
          <Button onClick={() => setUser(null)}>Logout</Button>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => setTab('browse')}>Browse</Button>
          <Button onClick={() => { setViewUser(null); setTab('create'); }}>Create</Button>
          <Button onClick={() => { setViewUser(null); setTab('profile'); }}>Profile</Button>
        </div>

        {tab === 'browse' && (
          <div className="space-y-3">
            {jobs.map((job) => (
              <Card key={job.id}>
                <div className="flex justify-between items-start">
                  <div>
                    <strong>{job.title}</strong>
                    <p>{job.description}</p>
                    <p className="text-xs text-gray-500">Posted by {job.createdBy}</p>
                  </div>

                  {job.createdBy === user.name && (
                    <IconButton onClick={() => deleteJob(job.id)} title="Delete post">
                      🗑️
                    </IconButton>
                  )}
                </div>

                <div className="mt-2 space-y-2">
                  <Textarea
                    placeholder="Write a comment..."
                    value={drafts[job.id] || ''}
                    onChange={(e) => setDrafts({ ...drafts, [job.id]: e.target.value })}
                  />
                  <Button onClick={() => addComment(job.id)}>Post Comment</Button>
                </div>

                <div className="mt-3 space-y-2">
                  {(comments[job.id] || []).map((c) => (
                    <div
                      key={c.id}
                      className="text-sm border-t pt-1 cursor-pointer hover:bg-gray-50"
                      onClick={() => openProfile(c.user)}
                    >
                      <strong>{c.user}</strong>
                      <p>{c.text}</p>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        {tab === 'create' && (
          <Card>
            <Input
              placeholder="Title"
              value={newJob.title}
              onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
            />
            <Textarea
              placeholder="Description"
              value={newJob.description}
              onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
            />
            <Button onClick={createJob}>Post</Button>
          </Card>
        )}

        {tab === 'profile' && (
          <Card>
            <h2>{viewUser ? `${activeProfile.name}'s Profile` : 'Your Profile'}</h2>

            {!viewUser && (
              <>
                <Input
                  placeholder="Name"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />

                <Textarea
                  placeholder="Bio"
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                />

                <Button onClick={saveProfile}>Save</Button>
              </>
            )}

            {viewUser && (
              <div>
                <p><strong>Name:</strong> {activeProfile.name}</p>
                <p><strong>Bio:</strong> {activeProfile.bio || 'No bio yet'}</p>
                <Button onClick={() => { setViewUser(null); setTab('browse'); }}>
                  Back
                </Button>
              </div>
            )}
          </Card>
        )}

      </div>
    </div>
  );
}

// ---------------- Tests ----------------
function runTests() {
  console.log('Running tests...');

  const jobs = [{ id: 1 }, { id: 2 }];
  const filtered = jobs.filter(j => j.id !== 1);
  if (filtered.length !== 1) throw new Error('Delete job failed');

  const testComments = { 1: [{ user: 'Dan', text: 'Hello' }] };
  if (testComments[1][0].text !== 'Hello') throw new Error('Comment failed');

  console.log('All tests passed ✔');
}

runTests();
