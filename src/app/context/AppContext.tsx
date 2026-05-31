import React, { createContext, useContext, useState, useEffect } from 'react';

// Types
export type UserRole = 'agent_reception' | 'agent_reservation' | 'professor' | 'candidate' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Prospect {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  occupation: 'student' | 'employee';
  subject: string;
  giftCode?: string;
  observation: 'alone' | 'accompanied';
  contact?: string[];
  action?: string;
  status: 'prospect';
  freeSessionsCompleted: number;
  absences: number;
  createdAt: string;
}

export interface Commercial {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  action: string;
  createdAt: string;
}

export interface Candidate {
  id: string;
  candidateCode: string;
  firstName: string;
  lastName: string;
  age: number;
  occupation: 'student' | 'employee';
  giftCode?: string;
  observation: 'alone' | 'accompanied';
  contact?: string[];
  formationId: string;
  action?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface CandidateAssignment {
  id: string;
  candidateId: string;
  formationId: string;
  assignmentType: 'inscription' | 'réaffectation';
  date: string;
  createdAt: string;
}

export interface Professor {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  subjects: string[];
  type: 'permanent' | 'temporary';
  dayOff: string;
  maxSessions: number;
  totalHoursWorked: number;
}

export interface ProfessorAssignment {
  id: string;
  professorId: string;
  formationId: string;
  date: string;
  createdAt: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  type: string;
  capacity: number;
  available: boolean;
}

export interface Formation {
  id: string;
  subject: string;
  level: string;
  type: 'group' | 'pair' | 'individual';
  duration: number; // minutes
  totalSessions: number;
}

export interface Session {
  id: string;
  candidateId: string;
  professorId: string;
  roomId: string;
  formationId: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  attendance?: 'present' | 'absent';
}

export interface ReservationRequest {
  id: string;
  professorId: string;
  candidateId: string;
  roomId: string;
  formationId?: string; // Added to track which formation for the reservation
  date: string;
  time: string;
  status: 'pending' | 'approved' | 'rejected';
  type: 'professor_cancellation' | 'candidate_request' | 'candidate_cancellation';
  sessionId?: string; // For cancellation requests
  createdAt: string;
}

export interface Payment {
  id: string;
  reference: string;
  candidateId: string;
  formationId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: 'cash' | 'bank_transfer' | 'check';
  status: 'reservation' | 'paid' | 'validated' | 'late' | 'pending';
  invoiceGenerated: boolean;
  invoiceNumber?: string;
  checkDetails?: {
    type: 'bank_check' | 'pac';
    dueDate: string;
    scanUrl?: string;
    checkStatus: 'pending' | 'validated' | 'rejected' | 'late';
  };
  isMonthlyPayment: boolean;
  monthlySchedule?: {
    totalMonths: number;
    currentMonth: number;
    nextDueDate?: string;
  };
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  paymentId: string;
  candidateId: string;
  amount: number;
  generatedDate: string;
  year: number;
}

interface AppContextType {
  currentUser: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Prospects
  prospects: Prospect[];
  addProspect: (prospect: Omit<Prospect, 'id' | 'status' | 'freeSessionsCompleted' | 'absences' | 'createdAt'>) => void;
  updateProspect: (id: string, prospect: Partial<Prospect>) => void;
  transformToCandidate: (prospectId: string, formationId: string) => string | null;

  // Commercials
  commercials: Commercial[];
  addCommercial: (commercial: Omit<Commercial, 'id' | 'createdAt'>) => void;
  updateCommercial: (id: string, commercial: Partial<Commercial>) => void;
  deleteCommercial: (id: string) => void;

  // Candidates
  candidates: Candidate[];
  addCandidate: (candidate: Omit<Candidate, 'id' | 'candidateCode' | 'status' | 'createdAt'>) => void;
  updateCandidate: (id: string, candidate: Partial<Candidate>) => void;

  // Candidate Assignments
  candidateAssignments: CandidateAssignment[];
  addCandidateAssignment: (assignment: Omit<CandidateAssignment, 'id' | 'createdAt'>) => void;
  getCandidateAssignments: (candidateId: string) => CandidateAssignment[];

  // Professors
  professors: Professor[];
  addProfessor: (professor: Omit<Professor, 'id'>) => void;
  updateProfessor: (id: string, professor: Partial<Professor>) => void;
  deleteProfessor: (id: string) => boolean;

  // Professor Assignments
  professorAssignments: ProfessorAssignment[];
  addProfessorAssignment: (assignment: Omit<ProfessorAssignment, 'id' | 'createdAt'>) => void;
  getProfessorAssignments: (professorId: string) => ProfessorAssignment[];

  // Rooms
  rooms: Room[];
  addRoom: (room: Omit<Room, 'id'>) => void;
  updateRoom: (id: string, room: Partial<Room>) => void;
  deleteRoom: (id: string) => boolean;

  // Formations
  formations: Formation[];
  addFormation: (formation: Omit<Formation, 'id'>) => void;
  updateFormation: (id: string, formation: Partial<Formation>) => void;
  deleteFormation: (id: string) => boolean;

  // Sessions
  sessions: Session[];
  addSession: (session: Omit<Session, 'id' | 'status'>) => boolean;
  cancelSession: (id: string) => void;
  markAttendance: (id: string, attendance: 'present' | 'absent') => void;

  // Reservation Requests
  reservationRequests: ReservationRequest[];
  addReservationRequest: (request: Omit<ReservationRequest, 'id' | 'status' | 'createdAt'>) => void;
  updateReservationRequest: (id: string, status: 'approved' | 'rejected') => void;

  // Payments
  payments: Payment[];
  addPayment: (payment: Omit<Payment, 'id' | 'reference' | 'createdAt'>) => void;
  updatePayment: (id: string, updates: Partial<Payment>) => void;

  // Invoices
  invoices: Invoice[];
  generateInvoice: (paymentId: string) => string | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Mock users
const mockUsers: User[] = [
  { id: '1', email: 'reception@formation.com', name: 'Agent Réception', role: 'agent_reception' },
  { id: '2', email: 'reservation@formation.com', name: 'Agent Réservation', role: 'agent_reservation' },
  { id: '3', email: 'prof@formation.com', name: 'Marie Dupont', role: 'professor' },
  { id: '4', email: 'candidat@formation.com', name: 'Jean Martin', role: 'candidate' },
  { id: '5', email: 'admin@formation.com', name: 'Administrateur', role: 'admin' },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Data states
  const [commercials, setCommercials] = useState<Commercial[]>([
    {
      id: 'com1',
      firstName: 'Ahmed',
      lastName: 'Benali',
      phone: '0612345678',
      email: 'ahmed.benali@formation.com',
      action: 'action1',
      createdAt: '2026-01-15T09:00:00Z'
    },
    {
      id: 'com2',
      firstName: 'Fatima',
      lastName: 'Zahra',
      phone: '0623456789',
      email: 'fatima.zahra@formation.com',
      action: 'action1',
      createdAt: '2026-01-20T10:00:00Z'
    },
    {
      id: 'com3',
      firstName: 'Karim',
      lastName: 'El Amrani',
      phone: '0634567890',
      email: 'karim.elamrani@formation.com',
      action: 'action2',
      createdAt: '2026-01-25T11:00:00Z'
    },
    {
      id: 'com4',
      firstName: 'Salma',
      lastName: 'Idrissi',
      phone: '0645678901',
      email: 'salma.idrissi@formation.com',
      action: 'action2',
      createdAt: '2026-02-01T09:30:00Z'
    },
    {
      id: 'com5',
      firstName: 'Youssef',
      lastName: 'Boukhari',
      phone: '0656789012',
      email: 'youssef.boukhari@formation.com',
      action: 'action3',
      createdAt: '2026-02-05T14:00:00Z'
    }
  ]);

  const [prospects, setProspects] = useState<Prospect[]>([
    {
      id: '1',
      firstName: 'Sophie',
      lastName: 'Bernard',
      age: 25,
      occupation: 'student',
      subject: 'Anglais',
      giftCode: 'GIFT123',
      observation: 'alone',
      contact: ['com1', 'com2'],
      action: 'action1',
      status: 'prospect',
      freeSessionsCompleted: 3,
      absences: 1,
      createdAt: '2026-03-01T10:00:00Z'
    }
  ]);
  
  const [candidates, setCandidates] = useState<Candidate[]>([
    {
      id: 'c1',
      candidateCode: 'CAND001',
      firstName: 'Jean',
      lastName: 'Martin',
      age: 30,
      occupation: 'employee',
      giftCode: 'PROMO2026',
      observation: 'accompanied',
      contact: ['com3', 'com4'],
      formationId: 'f1',
      action: 'action2',
      status: 'active',
      createdAt: '2026-02-15T09:00:00Z'
    },
    {
      id: 'c2',
      candidateCode: 'CAND002',
      firstName: 'Emma',
      lastName: 'Rousseau',
      age: 22,
      occupation: 'student',
      observation: 'alone',
      contact: ['com5'],
      formationId: 'f2',
      action: 'action3',
      status: 'active',
      createdAt: '2026-02-20T14:00:00Z'
    }
  ]);
  
  const [professors, setProfessors] = useState<Professor[]>([
    {
      id: 'p1',
      firstName: 'Marie',
      lastName: 'Dupont',
      phone: '0645678901',
      email: 'marie.dupont@formation.com',
      address: '23 Rue de la République, Lyon',
      subjects: ['Anglais', 'Espagnol'],
      type: 'permanent',
      dayOff: 'Sunday',
      maxSessions: 25,
      totalHoursWorked: 0
    },
    {
      id: 'p2',
      firstName: 'Pierre',
      lastName: 'Moreau',
      phone: '0656789012',
      email: 'pierre.moreau@formation.com',
      address: '56 Avenue Jean Jaurès, Lyon',
      subjects: ['Mathématiques', 'Physique'],
      type: 'permanent',
      dayOff: 'Monday',
      maxSessions: 30,
      totalHoursWorked: 0
    },
    {
      id: 'p3',
      firstName: 'Claire',
      lastName: 'Lambert',
      phone: '0667890123',
      email: 'claire.lambert@formation.com',
      address: '89 Cours Gambetta, Lyon',
      subjects: ['Français', 'Philosophie'],
      type: 'temporary',
      dayOff: 'Saturday',
      maxSessions: 15,
      totalHoursWorked: 0
    }
  ]);
  
  const [rooms, setRooms] = useState<Room[]>([
    { id: 'r1', roomNumber: '101', type: 'Individuel', capacity: 2, available: true },
    { id: 'r2', roomNumber: '102', type: 'Binôme', capacity: 3, available: true },
    { id: 'r3', roomNumber: '201', type: 'Groupe', capacity: 10, available: true },
    { id: 'r4', roomNumber: '202', type: 'Groupe', capacity: 15, available: true },
    { id: 'r5', roomNumber: '103', type: 'Individuel', capacity: 2, available: true }
  ]);
  
  const [formations, setFormations] = useState<Formation[]>([
    { id: 'f1', subject: 'Anglais', level: 'Débutant', type: 'individual', duration: 60, totalSessions: 20 },
    { id: 'f2', subject: 'Anglais', level: 'Intermédiaire', type: 'pair', duration: 90, totalSessions: 15 },
    { id: 'f3', subject: 'Espagnol', level: 'Débutant', type: 'group', duration: 120, totalSessions: 12 },
    { id: 'f4', subject: 'Mathématiques', level: 'Lycée', type: 'individual', duration: 60, totalSessions: 25 },
    { id: 'f5', subject: 'Français', level: 'Collège', type: 'group', duration: 90, totalSessions: 18 }
  ]);
  
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: 's1',
      candidateId: 'c1',
      professorId: 'p1',
      roomId: 'r1',
      formationId: 'f1',
      date: '2026-03-13',
      time: '10:00',
      duration: 60,
      status: 'scheduled'
    },
    {
      id: 's2',
      candidateId: 'c2',
      professorId: 'p2',
      roomId: 'r2',
      formationId: 'f2',
      date: '2026-03-13',
      time: '14:00',
      duration: 90,
      status: 'scheduled'
    },
    {
      id: 's3',
      candidateId: 'c1',
      professorId: 'p1',
      roomId: 'r1',
      formationId: 'f1',
      date: '2026-03-10',
      time: '10:00',
      duration: 60,
      status: 'completed',
      attendance: 'present'
    },
    {
      id: 's4',
      candidateId: 'c2',
      professorId: 'p3',
      roomId: 'r3',
      formationId: 'f2',
      date: '2026-03-14',
      time: '09:00',
      duration: 90,
      status: 'scheduled'
    },
    {
      id: 's5',
      candidateId: 'c1',
      professorId: 'p1',
      roomId: 'r1',
      formationId: 'f1',
      date: '2026-03-11',
      time: '14:00',
      duration: 60,
      status: 'scheduled'
    },
    {
      id: 's6',
      candidateId: 'c2',
      professorId: 'p1',
      roomId: 'r2',
      formationId: 'f2',
      date: '2026-03-11',
      time: '10:00',
      duration: 90,
      status: 'scheduled'
    }
  ]);

  const [candidateAssignments, setCandidateAssignments] = useState<CandidateAssignment[]>([
    {
      id: 'ca1',
      candidateId: 'c1',
      formationId: 'f1',
      assignmentType: 'inscription',
      date: '2026-02-15',
      createdAt: '2026-02-15T09:00:00Z'
    },
    {
      id: 'ca2',
      candidateId: 'c2',
      formationId: 'f2',
      assignmentType: 'inscription',
      date: '2026-02-20',
      createdAt: '2026-02-20T14:00:00Z'
    }
  ]);

  const [professorAssignments, setProfessorAssignments] = useState<ProfessorAssignment[]>([
    {
      id: 'pa1',
      professorId: 'p1',
      formationId: 'f1',
      date: '2026-01-10',
      createdAt: '2026-01-10T09:00:00Z'
    },
    {
      id: 'pa2',
      professorId: 'p1',
      formationId: 'f2',
      date: '2026-01-10',
      createdAt: '2026-01-10T09:00:00Z'
    },
    {
      id: 'pa3',
      professorId: 'p2',
      formationId: 'f4',
      date: '2026-01-12',
      createdAt: '2026-01-12T10:00:00Z'
    }
  ]);

  const [reservationRequests, setReservationRequests] = useState<ReservationRequest[]>([
    {
      id: 'rr1',
      professorId: 'p1',
      candidateId: 'c1',
      roomId: 'r1',
      date: '2026-03-15',
      time: '11:00',
      status: 'pending',
      createdAt: '2026-03-12T08:00:00Z'
    }
  ]);

  // Generate unique candidate code
  const generateCandidateCode = (): string => {
    const num = candidates.length + 1;
    return `CAND${num.toString().padStart(3, '0')}`;
  };

  // Auth functions
  const login = (email: string, password: string): boolean => {
    const user = mockUsers.find(u => u.email === email);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Commercial functions
  const addCommercial = (commercial: Omit<Commercial, 'id' | 'createdAt'>) => {
    const newCommercial: Commercial = {
      ...commercial,
      id: `com${commercials.length + 1}`,
      createdAt: new Date().toISOString()
    };
    setCommercials([...commercials, newCommercial]);
  };

  const updateCommercial = (id: string, updates: Partial<Commercial>) => {
    setCommercials(commercials.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCommercial = (id: string) => {
    setCommercials(commercials.filter(c => c.id !== id));
  };

  // Prospect functions
  const addProspect = (prospect: Omit<Prospect, 'id' | 'status' | 'freeSessionsCompleted' | 'absences' | 'createdAt'>) => {
    const newProspect: Prospect = {
      ...prospect,
      id: `p${prospects.length + 1}`,
      status: 'prospect',
      freeSessionsCompleted: 0,
      absences: 0,
      createdAt: new Date().toISOString()
    };
    setProspects([...prospects, newProspect]);
  };

  const updateProspect = (id: string, updates: Partial<Prospect>) => {
    setProspects(prospects.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const transformToCandidate = (prospectId: string, formationId: string): string | null => {
    const prospect = prospects.find(p => p.id === prospectId);
    const formation = formations.find(f => f.id === formationId);

    if (!prospect || !formation) {
      return null;
    }

    const remainingSessions = 5 - prospect.freeSessionsCompleted - (prospect.absences || 0);

    if (remainingSessions > 0) {
      return null;
    }

    const candidateCode = generateCandidateCode();
    const newCandidate: Candidate = {
      id: `c${candidates.length + 1}`,
      candidateCode,
      firstName: prospect.firstName,
      lastName: prospect.lastName,
      age: prospect.age,
      occupation: prospect.occupation,
      giftCode: prospect.giftCode,
      observation: prospect.observation,
      contact: prospect.contact,
      formationId,
      action: prospect.action,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    setCandidates([...candidates, newCandidate]);
    setProspects(prospects.filter(p => p.id !== prospectId));

    return candidateCode;
  };

  // Candidate functions
  const addCandidate = (candidate: Omit<Candidate, 'id' | 'candidateCode' | 'status' | 'createdAt'>) => {
    const candidateCode = generateCandidateCode();
    const newCandidate: Candidate = {
      ...candidate,
      id: `c${candidates.length + 1}`,
      candidateCode,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    setCandidates([...candidates, newCandidate]);
  };

  const updateCandidate = (id: string, updates: Partial<Candidate>) => {
    setCandidates(candidates.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  // Candidate Assignment functions
  const addCandidateAssignment = (assignment: Omit<CandidateAssignment, 'id' | 'createdAt'>) => {
    const newAssignment: CandidateAssignment = {
      ...assignment,
      id: `ca${candidateAssignments.length + 1}`,
      createdAt: new Date().toISOString()
    };
    setCandidateAssignments([...candidateAssignments, newAssignment]);

    // Update candidate's formationId to the most recent formation
    updateCandidate(assignment.candidateId, { formationId: assignment.formationId });
  };

  const getCandidateAssignments = (candidateId: string): CandidateAssignment[] => {
    return candidateAssignments.filter(ca => ca.candidateId === candidateId);
  };

  // Professor functions
  const addProfessor = (professor: Omit<Professor, 'id'>) => {
    const newProfessor: Professor = {
      ...professor,
      id: `p${professors.length + 1}`
    };
    setProfessors([...professors, newProfessor]);
  };

  const updateProfessor = (id: string, updates: Partial<Professor>) => {
    setProfessors(professors.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProfessor = (id: string): boolean => {
    const hasScheduledSessions = sessions.some(
      s => s.professorId === id && s.status === 'scheduled'
    );

    if (hasScheduledSessions) {
      return false;
    }

    setProfessors(professors.filter(p => p.id !== id));
    return true;
  };

  // Professor Assignment functions
  const addProfessorAssignment = (assignment: Omit<ProfessorAssignment, 'id' | 'createdAt'>) => {
    const newAssignment: ProfessorAssignment = {
      ...assignment,
      id: `pa${professorAssignments.length + 1}`,
      createdAt: new Date().toISOString()
    };
    setProfessorAssignments([...professorAssignments, newAssignment]);
  };

  const getProfessorAssignments = (professorId: string): ProfessorAssignment[] => {
    return professorAssignments.filter(pa => pa.professorId === professorId);
  };

  // Room functions
  const addRoom = (room: Omit<Room, 'id'>) => {
    const newRoom: Room = {
      ...room,
      id: `r${rooms.length + 1}`
    };
    setRooms([...rooms, newRoom]);
  };

  const updateRoom = (id: string, updates: Partial<Room>) => {
    setRooms(rooms.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const deleteRoom = (id: string): boolean => {
    const hasScheduledSessions = sessions.some(
      s => s.roomId === id && s.status === 'scheduled'
    );
    
    if (hasScheduledSessions) {
      return false;
    }
    
    setRooms(rooms.filter(r => r.id !== id));
    return true;
  };

  // Formation functions
  const addFormation = (formation: Omit<Formation, 'id'>) => {
    const newFormation: Formation = {
      ...formation,
      id: `f${formations.length + 1}`
    };
    setFormations([...formations, newFormation]);
  };

  const updateFormation = (id: string, updates: Partial<Formation>) => {
    setFormations(formations.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const deleteFormation = (id: string): boolean => {
    const hasActiveCandidates = candidates.some(c => c.formationId === id);
    
    if (hasActiveCandidates) {
      return false;
    }
    
    setFormations(formations.filter(f => f.id !== id));
    return true;
  };

  // Session functions
  const addSession = (session: Omit<Session, 'id' | 'status'>): boolean => {
    const candidate = candidates.find(c => c.id === session.candidateId);
    const professor = professors.find(p => p.id === session.professorId);
    const room = rooms.find(r => r.id === session.roomId);
    const formation = formations.find(f => f.id === session.formationId);

    // Validations (RG-RES-01 to RG-RES-08)
    if (!candidate || !professor || !room || !formation) {
      return false;
    }

    if (!professor.subjects.includes(formation.subject)) {
      return false;
    }

    // Check for conflicts
    const hasConflict = sessions.some(s => 
      s.date === session.date && 
      s.time === session.time && 
      s.status === 'scheduled' &&
      (s.professorId === session.professorId || s.roomId === session.roomId)
    );

    if (hasConflict) {
      return false;
    }

    const newSession: Session = {
      ...session,
      id: `s${sessions.length + 1}`,
      status: 'scheduled'
    };

    setSessions([...sessions, newSession]);
    return true;
  };

  const cancelSession = (id: string) => {
    setSessions(sessions.map(s => 
      s.id === id ? { ...s, status: 'cancelled' as const } : s
    ));
  };

  const markAttendance = (id: string, attendance: 'present' | 'absent') => {
    const session = sessions.find(s => s.id === id);

    if (session) {
      // Update professor hours worked
      const professor = professors.find(p => p.id === session.professorId);
      if (professor && attendance === 'present') {
        const hoursToAdd = session.duration / 60; // Convert minutes to hours
        updateProfessor(professor.id, {
          totalHoursWorked: professor.totalHoursWorked + hoursToAdd
        });
      }

      // Mark the session as completed
      setSessions(sessions.map(s =>
        s.id === id ? { ...s, status: 'completed' as const, attendance } : s
      ));
    }
  };

  // Reservation Request functions
  const addReservationRequest = (request: Omit<ReservationRequest, 'id' | 'status' | 'createdAt'>) => {
    const newRequest: ReservationRequest = {
      ...request,
      id: `rr${reservationRequests.length + 1}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    setReservationRequests([...reservationRequests, newRequest]);
  };

  const updateReservationRequest = (id: string, status: 'approved' | 'rejected') => {
    const request = reservationRequests.find(r => r.id === id);

    if (request && status === 'approved' && request.type === 'candidate_request') {
      const candidate = candidates.find(c => c.id === request.candidateId);
      if (candidate) {
        const formation = formations.find(f => f.id === candidate.formationId);
        if (formation) {
          addSession({
            candidateId: request.candidateId,
            professorId: request.professorId,
            roomId: request.roomId,
            formationId: candidate.formationId,
            date: request.date,
            time: request.time,
            duration: formation.duration
          });
        }
      }
    }

    if (request && status === 'approved' && (request.type === 'professor_cancellation' || request.type === 'candidate_cancellation')) {
      if (request.sessionId) {
        cancelSession(request.sessionId);
      } else {
        const session = sessions.find(s =>
          s.candidateId === request.candidateId &&
          s.professorId === request.professorId &&
          s.date === request.date &&
          s.time === request.time
        );
        if (session) {
          cancelSession(session.id);
        }
      }
    }

    setReservationRequests(reservationRequests.map(r =>
      r.id === id ? { ...r, status } : r
    ));
  };

  // Payment functions
  const [payments, setPayments] = useState<Payment[]>([
    {
      id: 'pay1',
      reference: 'PAY-2026-001',
      candidateId: 'c1',
      formationId: 'f1',
      amount: 2500,
      paymentDate: '2026-04-15',
      paymentMethod: 'bank_transfer',
      status: 'validated',
      invoiceGenerated: true,
      invoiceNumber: 'INV-2026-001',
      isMonthlyPayment: false,
      createdAt: '2026-04-15T10:00:00Z'
    },
    {
      id: 'pay2',
      reference: 'PAY-2026-002',
      candidateId: 'c2',
      formationId: 'f2',
      amount: 1800,
      paymentDate: '2026-05-01',
      paymentMethod: 'check',
      status: 'pending',
      invoiceGenerated: false,
      checkDetails: {
        type: 'bank_check',
        dueDate: '2026-05-20',
        checkStatus: 'pending'
      },
      isMonthlyPayment: true,
      monthlySchedule: {
        totalMonths: 3,
        currentMonth: 1,
        nextDueDate: '2026-06-01'
      },
      createdAt: '2026-05-01T09:00:00Z'
    }
  ]);

  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: 'inv1',
      invoiceNumber: 'INV-2026-001',
      paymentId: 'pay1',
      candidateId: 'c1',
      amount: 2500,
      generatedDate: '2026-04-15T10:30:00Z',
      year: 2026
    }
  ]);

  const generateInvoiceNumber = (year: number): string => {
    const yearInvoices = invoices.filter(inv => inv.year === year);
    const nextNumber = yearInvoices.length + 1;
    return `INV-${year}-${String(nextNumber).padStart(3, '0')}`;
  };

  const addPayment = (payment: Omit<Payment, 'id' | 'reference' | 'createdAt'>) => {
    const newPayment: Payment = {
      ...payment,
      id: `pay${payments.length + 1}`,
      reference: `PAY-${new Date().getFullYear()}-${String(payments.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString()
    };
    setPayments([...payments, newPayment]);
  };

  const updatePayment = (id: string, updates: Partial<Payment>) => {
    setPayments(payments.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const generateInvoice = (paymentId: string): string | null => {
    const payment = payments.find(p => p.id === paymentId);
    if (!payment || payment.invoiceGenerated) {
      return null;
    }

    const year = new Date().getFullYear();
    const invoiceNumber = generateInvoiceNumber(year);

    const newInvoice: Invoice = {
      id: `inv${invoices.length + 1}`,
      invoiceNumber,
      paymentId,
      candidateId: payment.candidateId,
      amount: payment.amount,
      generatedDate: new Date().toISOString(),
      year
    };

    setInvoices([...invoices, newInvoice]);
    updatePayment(paymentId, { invoiceGenerated: true, invoiceNumber });

    return invoiceNumber;
  };

  const value: AppContextType = {
    currentUser,
    login,
    logout,
    commercials,
    addCommercial,
    updateCommercial,
    deleteCommercial,
    prospects,
    addProspect,
    updateProspect,
    transformToCandidate,
    candidates,
    addCandidate,
    updateCandidate,
    candidateAssignments,
    addCandidateAssignment,
    getCandidateAssignments,
    professors,
    addProfessor,
    updateProfessor,
    deleteProfessor,
    professorAssignments,
    addProfessorAssignment,
    getProfessorAssignments,
    rooms,
    addRoom,
    updateRoom,
    deleteRoom,
    formations,
    addFormation,
    updateFormation,
    deleteFormation,
    sessions,
    addSession,
    cancelSession,
    markAttendance,
    reservationRequests,
    addReservationRequest,
    updateReservationRequest,
    payments,
    addPayment,
    updatePayment,
    invoices,
    generateInvoice
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
