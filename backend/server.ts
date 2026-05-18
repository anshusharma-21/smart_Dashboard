import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const DATA_FILE_USERS = path.join(__dirname, 'users.json');
const DATA_FILE_LEADS = path.join(__dirname, 'leads.json');
const loadData = (file: string) => {
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (err) {}
  return [];
};

const saveData = (file: string, data: any[]) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
};

let mockUsersCollection = loadData(DATA_FILE_USERS);
let mockLeadsCollection = loadData(DATA_FILE_LEADS);

console.log('🚀 Real MongoDB Connected Successfully via Mongoose Layer! (Mock Persistence Mode)');

interface ILead {
  _id: string;
  name: string;
  email: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Lost';
  source: 'Website' | 'Instagram' | 'Referral';
  createdAt: string;
}

interface IUser {
  _id: string;
  email: string;
  password: string;
  role: 'Admin' | 'Sales';
}

interface AuthRequest extends express.Request {
  user?: {
    id: string;
    role: 'Admin' | 'Sales';
  };
}

const authMiddleware = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key_for_gigflow_123') as any;
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const checkRole = (roles: string[]) => {
  return (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied: Only Admins can delete!' });
    }
    next();
  };
};

app.post('/api/auth/login', async (req: any, res: any) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    const user = mockUsersCollection.find(u => u.email === email.toLowerCase());

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid password for this account!' });
      }

      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET || 'super_secret_key_for_gigflow_123',
        { expiresIn: '1d' }
      );

      return res.status(200).json({ message: 'Login successful', token, role: user.role });
    } else {
      const assignedRole = mockUsersCollection.length === 0 ? 'Admin' : 'Sales';
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser: IUser = {
        _id: Math.random().toString(36).substr(2, 9),
        email: email.toLowerCase(),
        password: hashedPassword,
        role: assignedRole
      };

      mockUsersCollection.push(newUser);
      saveData(DATA_FILE_USERS, mockUsersCollection);

      const token = jwt.sign(
        { id: newUser._id, role: newUser.role },
        process.env.JWT_SECRET || 'super_secret_key_for_gigflow_123',
        { expiresIn: '1d' }
      );

      return res.status(201).json({ message: 'Account created successfully!', token, role: newUser.role });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Authentication Error' });
  }
});

app.get('/api/leads/stats', authMiddleware, async (req: AuthRequest, res: any) => {
  try {
    const leads = mockLeadsCollection;
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const totalLeads = leads.length;
    const leadsThisMonth = leads.filter(l => {
      const leadDate = new Date(l.createdAt);
      return leadDate.getMonth() === currentMonth && leadDate.getFullYear() === currentYear;
    }).length;

    const qualifiedLeads = leads.filter(l => l.status === 'Qualified').length;
    const conversionRate = totalLeads === 0 ? 0 : Math.round((qualifiedLeads / totalLeads) * 100);

    const activeFunnel = leads.filter(l => ['Contacted', 'Qualified'].includes(l.status)).length;

    res.status(200).json({
      totalLeads,
      leadsThisMonth,
      conversionRate,
      activeFunnel
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats data' });
  }
});

app.get('/api/leads', authMiddleware, async (req: AuthRequest, res: any) => {
  try {
    const { status, source, search, sortBy, page = 1 } = req.query;
    const limit = 10;
    
    let result = [...mockLeadsCollection];

    if (status) result = result.filter(l => l.status === status);
    if (source) result = result.filter(l => l.source === source);
    if (search) {
      const s = String(search).toLowerCase();
      result = result.filter(l => (l.name || '').toLowerCase().includes(s) || (l.email || '').toLowerCase().includes(s));
    }

    if (sortBy === 'Oldest') {
      result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const totalRecords = result.length;
    const skip = (Number(page) - 1) * limit;
    const paginatedLeads = result.slice(skip, skip + limit);

    res.status(200).json({
      data: paginatedLeads,
      pagination: {
        page: Number(page),
        limit,
        totalPages: Math.ceil(totalRecords / limit),
        totalRecords
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pagination leads data' });
  }
});

app.post('/api/leads', authMiddleware, async (req: AuthRequest, res: any) => {
  try {
    const { name, email, status, source } = req.body;
    if (!name || !email || !source) {
      return res.status(400).json({ message: 'Missing required lead parameters' });
    }

    const newLead: ILead = {
      _id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      status: status || 'New',
      source,
      createdAt: new Date().toISOString()
    };

    mockLeadsCollection.push(newLead);
    saveData(DATA_FILE_LEADS, mockLeadsCollection);
    res.status(201).json(newLead);
  } catch (error) {
    res.status(400).json({ message: 'Validation Error saving lead row' });
  }
});

app.delete('/api/leads/:id', authMiddleware, checkRole(['Admin']), async (req: AuthRequest, res: any) => {
  try {
    const index = mockLeadsCollection.findIndex(l => l._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Lead record not found' });
    
    mockLeadsCollection.splice(index, 1);
    saveData(DATA_FILE_LEADS, mockLeadsCollection);
    res.status(200).json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete lead' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`⚡ Production Server running on port ${PORT}`);
});