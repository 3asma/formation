import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Search, UserPlus, Pencil, Trash2, User, Briefcase, Hash, Gift, Eye, Users, BookOpen, Calendar, DollarSign, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Candidates() {
  const { currentUser, candidates, formations, commercials, addCandidate, updateCandidate, addCandidateAssignment } = useApp();
  const [searchCode, setSearchCode] = useState('');
  const [searchResult, setSearchResult] = useState<typeof candidates[0] | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    age: '',
    occupation: 'student' as 'student' | 'employee',
    giftCode: '',
    observation: 'alone' as 'alone' | 'accompanied',
    contact: [] as string[],
    action: ''
  });

  const [assignmentForm, setAssignmentForm] = useState({
    candidateId: '',
    formationType: '',
    duration: '',
    price: '',
    startDate: '',
    assignmentType: 'inscription' as 'inscription' | 'réaffectation'
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    const candidate = candidates.find(c => c.candidateCode.toLowerCase() === searchCode.toLowerCase());
    setSearchResult(candidate || null);
    if (!candidate) {
      toast.error(`Aucun candidat trouvé avec le code "${searchCode}"`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    addCandidate({
      firstName: formData.firstName,
      lastName: formData.lastName,
      age: parseInt(formData.age),
      occupation: formData.occupation,
      giftCode: formData.giftCode || undefined,
      observation: formData.observation,
      contact: formData.contact.length > 0 ? formData.contact : undefined,
      formationId: 'unassigned',
      action: formData.action || undefined
    });

    toast.success('Candidat ajouté avec succès');
    setIsAddDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      age: '',
      occupation: 'student',
      giftCode: '',
      observation: 'alone',
      contact: [],
      action: ''
    });
  };

  const resetAssignmentForm = () => {
    setAssignmentForm({
      candidateId: '',
      formationType: '',
      duration: '',
      price: '',
      startDate: '',
      assignmentType: 'inscription'
    });
  };

  const handleEdit = (candidateId: string) => {
    const candidate = candidates.find(c => c.id === candidateId);
    if (candidate) {
      setFormData({
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        age: candidate.age.toString(),
        occupation: candidate.occupation,
        giftCode: candidate.giftCode || '',
        observation: candidate.observation,
        contact: candidate.contact || [],
        action: candidate.action || ''
      });
      setSelectedCandidate(candidateId);
      setIsEditDialogOpen(true);
    }
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCandidate) return;

    const candidate = candidates.find(c => c.id === selectedCandidate);
    updateCandidate(selectedCandidate, {
      firstName: formData.firstName,
      lastName: formData.lastName,
      age: parseInt(formData.age),
      occupation: formData.occupation,
      giftCode: formData.giftCode || undefined,
      observation: formData.observation,
      contact: formData.contact.length > 0 ? formData.contact : undefined,
      formationId: candidate?.formationId || 'unassigned',
      action: formData.action || undefined
    });

    toast.success('Candidat modifié avec succès');
    setIsEditDialogOpen(false);
    setSelectedCandidate(null);
    resetForm();
  };

  const handleAssignment = (e: React.FormEvent) => {
    e.preventDefault();

    if (!assignmentForm.candidateId || !assignmentForm.formationType) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    toast.success(`Candidat ${assignmentForm.assignmentType === 'inscription' ? 'inscrit' : 'réaffecté'} avec succès`);
    setIsAssignDialogOpen(false);
    resetAssignmentForm();
  };

  const handleDeleteClick = (candidateId: string) => {
    setSelectedCandidate(candidateId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!selectedCandidate) return;

    updateCandidate(selectedCandidate, { status: 'inactive' });
    toast.success('Candidat supprimé avec succès');

    setIsDeleteDialogOpen(false);
    setSelectedCandidate(null);
  };

  const getFormation = (formationId: string) => {
    return formations.find(f => f.id === formationId);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Candidats</h1>
          <p className="text-gray-500 mt-2">Recherche, consultation et gestion des candidats inscrits</p>
        </div>

        <div className="flex gap-3">
          {(currentUser?.role === 'agent_reservation' || currentUser?.role === 'admin') && (
            <>
              <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="lg" className="shadow-sm">
                    <BookOpen size={20} className="mr-2" />
                    Affecter à une formation
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <DialogTitle className="text-2xl flex items-center gap-2">
                      <BookOpen className="text-blue-600" />
                      Affecter un candidat à une formation
                    </DialogTitle>
                    <DialogDescription>
                      Inscription ou réaffectation d'un candidat
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleAssignment} className="space-y-6">
                    {/* Sélection du candidat */}
                    <div className="space-y-2">
                      <Label htmlFor="assignCandidate" className="text-base font-semibold flex items-center gap-2">
                        <User size={18} className="text-gray-600" />
                        Candidat *
                      </Label>
                      <Select
                        value={assignmentForm.candidateId}
                        onValueChange={(value) => setAssignmentForm(prev => ({ ...prev, candidateId: value }))}
                        required
                      >
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue placeholder="Sélectionner un candidat" />
                        </SelectTrigger>
                        <SelectContent>
                          {candidates.filter(c => c.status === 'active').map((candidate) => (
                            <SelectItem key={candidate.id} value={candidate.id}>
                              {candidate.candidateCode} - {candidate.firstName} {candidate.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Type d'affectation */}
                    <div className="space-y-3">
                      <Label className="text-base font-semibold">Type d'affectation *</Label>
                      <RadioGroup
                        value={assignmentForm.assignmentType}
                        onValueChange={(value: 'inscription' | 'réaffectation') => setAssignmentForm(prev => ({ ...prev, assignmentType: value }))}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2 border rounded-xl p-4 flex-1 cursor-pointer hover:bg-gray-50">
                          <RadioGroupItem value="inscription" id="inscription" />
                          <Label htmlFor="inscription" className="font-normal cursor-pointer flex-1">
                            <p className="font-semibold">Inscription</p>
                            <p className="text-xs text-gray-500">Première inscription du candidat</p>
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 border rounded-xl p-4 flex-1 cursor-pointer hover:bg-gray-50">
                          <RadioGroupItem value="réaffectation" id="réaffectation" />
                          <Label htmlFor="réaffectation" className="font-normal cursor-pointer flex-1">
                            <p className="font-semibold">Réaffectation</p>
                            <p className="text-xs text-gray-500">Changement de formation</p>
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      {/* Type de formation */}
                      <div className="space-y-2">
                        <Label htmlFor="formationType" className="text-base font-semibold flex items-center gap-2">
                          <BookOpen size={18} className="text-gray-600" />
                          Type de formation *
                        </Label>
                        <Select
                          value={assignmentForm.formationType}
                          onValueChange={(value) => setAssignmentForm(prev => ({ ...prev, formationType: value }))}
                          required
                        >
                          <SelectTrigger className="h-12 rounded-xl">
                            <SelectValue placeholder="Sélectionner le type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="anglais">Anglais</SelectItem>
                            <SelectItem value="francais">Français</SelectItem>
                            <SelectItem value="espagnol">Espagnol</SelectItem>
                            <SelectItem value="allemand">Allemand</SelectItem>
                            <SelectItem value="arabe">Arabe</SelectItem>
                            <SelectItem value="informatique">Informatique</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Durée */}
                      <div className="space-y-2">
                        <Label htmlFor="duration" className="text-base font-semibold flex items-center gap-2">
                          <Clock size={18} className="text-gray-600" />
                          Durée (mois) *
                        </Label>
                        <Input
                          id="duration"
                          type="number"
                          min="1"
                          max="24"
                          value={assignmentForm.duration}
                          onChange={(e) => setAssignmentForm(prev => ({ ...prev, duration: e.target.value }))}
                          className="h-12 rounded-xl"
                          placeholder="Ex: 6 mois"
                          required
                        />
                      </div>

                      {/* Prix */}
                      <div className="space-y-2">
                        <Label htmlFor="price" className="text-base font-semibold flex items-center gap-2">
                          <DollarSign size={18} className="text-gray-600" />
                          Prix (DH) *
                        </Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          value={assignmentForm.price}
                          onChange={(e) => setAssignmentForm(prev => ({ ...prev, price: e.target.value }))}
                          className="h-12 rounded-xl"
                          placeholder="Ex: 2500 DH"
                          required
                        />
                      </div>

                      {/* Date de début */}
                      <div className="space-y-2">
                        <Label htmlFor="startDate" className="text-base font-semibold flex items-center gap-2">
                          <Calendar size={18} className="text-gray-600" />
                          Date de début *
                        </Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={assignmentForm.startDate}
                          onChange={(e) => setAssignmentForm(prev => ({ ...prev, startDate: e.target.value }))}
                          className="h-12 rounded-xl"
                          required
                        />
                      </div>
                    </div>

                    {/* Carte récapitulative */}
                    {assignmentForm.formationType && assignmentForm.duration && assignmentForm.price && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 space-y-3">
                        <h4 className="font-semibold text-lg text-blue-900 flex items-center gap-2">
                          <CheckCircle className="text-blue-600" size={20} />
                          Récapitulatif de l'affectation
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-blue-700 font-medium">Type de formation</p>
                            <p className="text-blue-900 font-semibold capitalize">{assignmentForm.formationType}</p>
                          </div>
                          <div>
                            <p className="text-blue-700 font-medium">Type d'affectation</p>
                            <p className="text-blue-900 font-semibold capitalize">{assignmentForm.assignmentType}</p>
                          </div>
                          <div>
                            <p className="text-blue-700 font-medium">Durée</p>
                            <p className="text-blue-900 font-semibold">{assignmentForm.duration} mois</p>
                          </div>
                          <div>
                            <p className="text-blue-700 font-medium">Prix total</p>
                            <p className="text-blue-900 font-semibold">{parseFloat(assignmentForm.price).toLocaleString()} DH</p>
                          </div>
                          <div>
                            <p className="text-blue-700 font-medium">Prix mensuel</p>
                            <p className="text-blue-900 font-semibold">
                              {(parseFloat(assignmentForm.price) / parseInt(assignmentForm.duration)).toFixed(2)} DH/mois
                            </p>
                          </div>
                          <div>
                            <p className="text-blue-700 font-medium">Date de début</p>
                            <p className="text-blue-900 font-semibold">
                              {assignmentForm.startDate && new Date(assignmentForm.startDate).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsAssignDialogOpen(false);
                          resetAssignmentForm();
                        }}
                      >
                        Annuler
                      </Button>
                      <Button type="submit" size="lg">
                        <CheckCircle size={18} className="mr-2" />
                        Affecter à la formation
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="shadow-md">
                    <UserPlus size={20} className="mr-2" />
                    Nouveau candidat
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-2xl">Ajouter un nouveau candidat</DialogTitle>
                    <DialogDescription>
                      Remplissez les informations du candidat pour créer sa fiche
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Section Informations principales */}
                    <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <User className="text-blue-600" size={20} />
                        Informations principales
                      </h3>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="firstName" className="text-base font-semibold flex items-center gap-2">
                            <User size={16} className="text-gray-600" />
                            Prénom *
                          </Label>
                          <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) => handleInputChange('firstName', e.target.value)}
                            className="h-12 rounded-xl"
                            placeholder="Entrez le prénom"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="lastName" className="text-base font-semibold flex items-center gap-2">
                            <User size={16} className="text-gray-600" />
                            Nom *
                          </Label>
                          <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) => handleInputChange('lastName', e.target.value)}
                            className="h-12 rounded-xl"
                            placeholder="Entrez le nom"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="occupation" className="text-base font-semibold flex items-center gap-2">
                            <Briefcase size={16} className="text-gray-600" />
                            Fonction *
                          </Label>
                          <Select
                            value={formData.occupation}
                            onValueChange={(value) => handleInputChange('occupation', value)}
                          >
                            <SelectTrigger className="h-12 rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="student">Étudiant</SelectItem>
                              <SelectItem value="employee">Employé</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="age" className="text-base font-semibold flex items-center gap-2">
                            <Hash size={16} className="text-gray-600" />
                            Âge *
                          </Label>
                          <Input
                            id="age"
                            type="number"
                            value={formData.age}
                            onChange={(e) => handleInputChange('age', e.target.value)}
                            className="h-12 rounded-xl"
                            placeholder="Ex: 25"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section Informations complémentaires */}
                    <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Gift className="text-purple-600" size={20} />
                        Informations complémentaires
                      </h3>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="giftCode" className="text-base font-semibold flex items-center gap-2">
                            <Gift size={16} className="text-gray-600" />
                            Code cadeau
                          </Label>
                          <Input
                            id="giftCode"
                            value={formData.giftCode}
                            onChange={(e) => handleInputChange('giftCode', e.target.value)}
                            className="h-12 rounded-xl"
                            placeholder="Ex: PROMO2026"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="observation" className="text-base font-semibold flex items-center gap-2">
                            <Eye size={16} className="text-gray-600" />
                            Observation *
                          </Label>
                          <Select
                            value={formData.observation}
                            onValueChange={(value) => handleInputChange('observation', value)}
                          >
                            <SelectTrigger className="h-12 rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="alone">Seul</SelectItem>
                              <SelectItem value="accompanied">Accompagné</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="action" className="text-base font-semibold flex items-center gap-2">
                            <Briefcase size={16} className="text-gray-600" />
                            Action *
                          </Label>
                          <Select
                            value={formData.action}
                            onValueChange={(value) => {
                              handleInputChange('action', value);
                              setFormData(prev => ({ ...prev, contact: [] }));
                            }}
                          >
                            <SelectTrigger className="h-12 rounded-xl">
                              <SelectValue placeholder="Sélectionner une action" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="action1">Action 1</SelectItem>
                              <SelectItem value="action2">Action 2</SelectItem>
                              <SelectItem value="action3">Action 3</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="contact" className="text-base font-semibold flex items-center gap-2">
                            <Users size={16} className="text-gray-600" />
                            Contact {formData.action && '*'}
                          </Label>
                          {formData.action ? (
                            <div className="border rounded-xl p-4 space-y-2 max-h-32 overflow-y-auto bg-white">
                              {commercials
                                .filter(c => c.action === formData.action)
                                .map((commercial) => (
                                  <div key={commercial.id} className="flex items-center space-x-2">
                                    <input
                                      type="checkbox"
                                      id={`commercial-${commercial.id}`}
                                      checked={formData.contact.includes(commercial.id)}
                                      onChange={(e) => {
                                        const newContacts = e.target.checked
                                          ? [...formData.contact, commercial.id]
                                          : formData.contact.filter(id => id !== commercial.id);
                                        setFormData(prev => ({ ...prev, contact: newContacts }));
                                      }}
                                      className="w-4 h-4 rounded border-gray-300"
                                    />
                                    <label
                                      htmlFor={`commercial-${commercial.id}`}
                                      className="text-sm cursor-pointer flex-1"
                                    >
                                      {commercial.firstName} {commercial.lastName}
                                    </label>
                                  </div>
                                ))}
                            </div>
                          ) : (
                            <div className="border rounded-xl p-4 text-sm text-gray-500 bg-white h-12 flex items-center">
                              Sélectionnez d'abord une action
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={() => {
                          setIsAddDialogOpen(false);
                          resetForm();
                        }}
                      >
                        Annuler
                      </Button>
                      <Button type="submit" size="lg">
                        <CheckCircle size={18} className="mr-2" />
                        Enregistrer le candidat
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </>
          )}
        </div>
      </div>

      {/* Search Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="searchCode" className="text-base font-semibold flex items-center gap-2">
                <Search size={18} className="text-gray-600" />
                Rechercher un candidat par code
              </Label>
              <Input
                id="searchCode"
                placeholder="Ex: CAND001"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleSearch} size="lg" className="h-12">
                <Search size={18} className="mr-2" />
                Rechercher
              </Button>
            </div>
          </div>

          {searchResult && (
            <div className="mt-6 p-6 bg-white rounded-xl border border-blue-200 shadow-sm">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <CheckCircle className="text-green-600" size={20} />
                Résultat de la recherche
              </h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Nom complet</p>
                  <p className="font-semibold text-lg">{searchResult.firstName} {searchResult.lastName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Code candidat</p>
                  <p className="font-mono font-semibold text-lg">{searchResult.candidateCode}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Statut</p>
                  <Badge className={searchResult.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {searchResult.status === 'active' ? 'Actif' : 'Inactif'}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Formation</p>
                  <p className="font-medium">{getFormation(searchResult.formationId)?.subject || 'Non affecté'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Niveau</p>
                  <p className="font-medium">{getFormation(searchResult.formationId)?.level || '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Type</p>
                  <p className="font-medium capitalize">{getFormation(searchResult.formationId)?.type || '-'}</p>
                </div>
              </div>
            </div>
          )}

          {searchCode && !searchResult && searchCode.length > 0 && (
            <div className="mt-6 p-4 bg-red-50 rounded-xl border border-red-200 text-red-700 flex items-center gap-2">
              <XCircle size={20} />
              <span>Aucun candidat trouvé avec le code "{searchCode}"</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Candidates Table */}
      <Card>
        <CardHeader className="bg-gray-50 border-b">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-xl">Tous les candidats</CardTitle>
              <CardDescription className="mt-1">
                {candidates.filter(c => c.status === 'active').length} candidat{candidates.filter(c => c.status === 'active').length > 1 ? 's' : ''} actif{candidates.filter(c => c.status === 'active').length > 1 ? 's' : ''}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {candidates.length === 0 ? (
            <div className="text-center py-12">
              <UserPlus size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Aucun candidat enregistré</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">Code</TableHead>
                  <TableHead className="font-semibold">Nom</TableHead>
                  <TableHead className="font-semibold">Fonction</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {candidates.map((candidate) => (
                  <TableRow key={candidate.id} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-sm font-semibold">{candidate.candidateCode}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User size={18} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold">{candidate.firstName} {candidate.lastName}</p>
                          <p className="text-xs text-gray-500">{candidate.age} ans</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {candidate.occupation === 'student' ? 'Étudiant' : 'Employé'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={candidate.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {candidate.status === 'active' ? 'Actif' : 'Inactif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(candidate.id)}
                        >
                          <Pencil size={16} className="mr-1" />
                          Modifier
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteClick(candidate.id)}
                        >
                          <Trash2 size={16} className="mr-1" />
                          Supprimer
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Modifier le candidat</DialogTitle>
            <DialogDescription>
              Modifiez les informations du candidat
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="space-y-6">
            {/* Même structure que le formulaire d'ajout */}
            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <User className="text-blue-600" size={20} />
                Informations principales
              </h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="edit-firstName" className="text-base font-semibold flex items-center gap-2">
                    <User size={16} className="text-gray-600" />
                    Prénom *
                  </Label>
                  <Input
                    id="edit-firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="h-12 rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-lastName" className="text-base font-semibold flex items-center gap-2">
                    <User size={16} className="text-gray-600" />
                    Nom *
                  </Label>
                  <Input
                    id="edit-lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="h-12 rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-occupation" className="text-base font-semibold flex items-center gap-2">
                    <Briefcase size={16} className="text-gray-600" />
                    Fonction *
                  </Label>
                  <Select value={formData.occupation} onValueChange={(value) => handleInputChange('occupation', value)}>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Étudiant</SelectItem>
                      <SelectItem value="employee">Employé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-age" className="text-base font-semibold flex items-center gap-2">
                    <Hash size={16} className="text-gray-600" />
                    Âge *
                  </Label>
                  <Input
                    id="edit-age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    className="h-12 rounded-xl"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Gift className="text-purple-600" size={20} />
                Informations complémentaires
              </h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="edit-giftCode" className="text-base font-semibold flex items-center gap-2">
                    <Gift size={16} className="text-gray-600" />
                    Code cadeau
                  </Label>
                  <Input
                    id="edit-giftCode"
                    value={formData.giftCode}
                    onChange={(e) => handleInputChange('giftCode', e.target.value)}
                    className="h-12 rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-observation" className="text-base font-semibold flex items-center gap-2">
                    <Eye size={16} className="text-gray-600" />
                    Observation *
                  </Label>
                  <Select value={formData.observation} onValueChange={(value) => handleInputChange('observation', value)}>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="alone">Seul</SelectItem>
                      <SelectItem value="accompanied">Accompagné</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-action" className="text-base font-semibold flex items-center gap-2">
                    <Briefcase size={16} className="text-gray-600" />
                    Action *
                  </Label>
                  <Select
                    value={formData.action}
                    onValueChange={(value) => {
                      handleInputChange('action', value);
                      setFormData(prev => ({ ...prev, contact: [] }));
                    }}
                  >
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Sélectionner une action" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="action1">Action 1</SelectItem>
                      <SelectItem value="action2">Action 2</SelectItem>
                      <SelectItem value="action3">Action 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-contact" className="text-base font-semibold flex items-center gap-2">
                    <Users size={16} className="text-gray-600" />
                    Contact {formData.action && '*'}
                  </Label>
                  {formData.action ? (
                    <div className="border rounded-xl p-4 space-y-2 max-h-32 overflow-y-auto bg-white">
                      {commercials
                        .filter(c => c.action === formData.action)
                        .map((commercial) => (
                          <div key={commercial.id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`edit-commercial-${commercial.id}`}
                              checked={formData.contact.includes(commercial.id)}
                              onChange={(e) => {
                                const newContacts = e.target.checked
                                  ? [...formData.contact, commercial.id]
                                  : formData.contact.filter(id => id !== commercial.id);
                                setFormData(prev => ({ ...prev, contact: newContacts }));
                              }}
                              className="w-4 h-4 rounded border-gray-300"
                            />
                            <label
                              htmlFor={`edit-commercial-${commercial.id}`}
                              className="text-sm cursor-pointer flex-1"
                            >
                              {commercial.firstName} {commercial.lastName}
                            </label>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="border rounded-xl p-4 text-sm text-gray-500 bg-white h-12 flex items-center">
                      Sélectionnez d'abord une action
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  resetForm();
                }}
              >
                Annuler
              </Button>
              <Button type="submit" size="lg">
                <CheckCircle size={18} className="mr-2" />
                Enregistrer les modifications
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="text-red-600" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce candidat ? Le candidat sera marqué comme inactif.
              Cette action peut être annulée en modifiant le statut du candidat.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
