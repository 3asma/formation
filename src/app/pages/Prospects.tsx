import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { UserPlus, ArrowRight, User, Briefcase, Calendar, Hash, Gift, Eye, Users, DollarSign, Clock, BookOpen, ShieldAlert, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Prospects() {
  const { currentUser, prospects, addProspect, updateProspect, transformToCandidate, formations, commercials } = useApp();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isTransformAlertOpen, setIsTransformAlertOpen] = useState(false);
  const [selectedProspect, setSelectedProspect] = useState<string | null>(null);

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
    prospectId: '',
    formationType: '',
    duration: '',
    price: '',
    startDate: ''
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
      prospectId: '',
      formationType: '',
      duration: '',
      price: '',
      startDate: ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    addProspect({
      firstName: formData.firstName,
      lastName: formData.lastName,
      age: parseInt(formData.age),
      occupation: formData.occupation,
      subject: 'Non affecté',
      giftCode: formData.giftCode || undefined,
      observation: formData.observation,
      contact: formData.contact.length > 0 ? formData.contact : undefined,
      action: formData.action || undefined
    });

    toast.success('Prospect ajouté avec succès');
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleAssignment = (e: React.FormEvent) => {
    e.preventDefault();

    if (!assignmentForm.prospectId || !assignmentForm.formationType) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    toast.success('Affectation enregistrée avec succès');
    setIsAssignDialogOpen(false);
    resetAssignmentForm();
  };

  const handleTransformClick = (prospectId: string) => {
    // Vérifier les permissions - Seul l'agent de réservation peut transformer
    if (currentUser?.role !== 'agent_reservation' && currentUser?.role !== 'admin') {
      toast.error('Seul l\'Agent de réservation peut transformer un prospect en candidat');
      return;
    }

    const prospect = prospects.find(p => p.id === prospectId);
    if (!prospect) return;

    const remainingSessions = 5 - prospect.freeSessionsCompleted - (prospect.absences || 0);
    if (remainingSessions > 0) {
      toast.error(`Le prospect doit compléter toutes ses séances gratuites (${remainingSessions} restantes)`);
      return;
    }

    setSelectedProspect(prospectId);
    setIsTransformAlertOpen(true);
  };

  const handleMarkSession = (prospectId: string) => {
    const prospect = prospects.find(p => p.id === prospectId);
    if (prospect) {
      updateProspect(prospectId, {
        freeSessionsCompleted: prospect.freeSessionsCompleted + 1
      });
      toast.success('Séance marquée comme complétée');
    }
  };

  const handleMarkAbsence = (prospectId: string) => {
    const prospect = prospects.find(p => p.id === prospectId);
    if (prospect) {
      updateProspect(prospectId, {
        absences: (prospect.absences || 0) + 1
      });
      toast.error('Absence enregistrée');
    }
  };

  const confirmTransform = () => {
    if (!selectedProspect) return;

    // Transformation simple - l'agent doit ensuite affecter une formation
    const candidateCode = transformToCandidate(selectedProspect, 'f1'); // Formation par défaut

    if (candidateCode) {
      toast.success(`Prospect transformé en candidat avec le code ${candidateCode}`);
    } else {
      toast.error('Erreur lors de la transformation');
    }

    setIsTransformAlertOpen(false);
    setSelectedProspect(null);
  };

  // Check user permissions for transform action
  const canTransform = currentUser?.role === 'agent_reservation' || currentUser?.role === 'admin';

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Prospects</h1>
          <p className="text-gray-500 mt-2">Gérer et suivre tous les prospects du centre de formation</p>
        </div>
        <div className="flex gap-3">
          {/* Affectation accessible pour Agent de réception ET Agent de réservation */}
          {(currentUser?.role === 'agent_reception' || currentUser?.role === 'agent_reservation' || currentUser?.role === 'admin') && (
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
                    Affecter un prospect à une formation
                  </DialogTitle>
                  <DialogDescription>
                    Remplissez les informations pour affecter le prospect à une formation
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleAssignment} className="space-y-6">
                  {/* Sélection du prospect */}
                  <div className="space-y-2">
                    <Label htmlFor="assignProspect" className="text-base font-semibold flex items-center gap-2">
                      <User size={18} className="text-gray-600" />
                      Prospect *
                    </Label>
                    <Select
                      value={assignmentForm.prospectId}
                      onValueChange={(value) => setAssignmentForm(prev => ({ ...prev, prospectId: value }))}
                      required
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue placeholder="Sélectionner un prospect" />
                      </SelectTrigger>
                      <SelectContent>
                        {prospects.map((prospect) => (
                          <SelectItem key={prospect.id} value={prospect.id}>
                            {prospect.firstName} {prospect.lastName} - {prospect.age} ans
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
          )}

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-md">
                <UserPlus size={20} className="mr-2" />
                Nouveau prospect
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl">Ajouter un nouveau prospect</DialogTitle>
                <DialogDescription>
                  Remplissez les informations du prospect pour créer sa fiche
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
                    Enregistrer le prospect
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tableau des prospects */}
      <Card>
        <CardHeader className="bg-gray-50 border-b">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-xl">Liste des prospects</CardTitle>
              <CardDescription className="mt-1">
                {prospects.length} prospect{prospects.length > 1 ? 's' : ''} enregistré{prospects.length > 1 ? 's' : ''}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {prospects.length === 0 ? (
            <div className="text-center py-12">
              <UserPlus size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Aucun prospect enregistré</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">Nom</TableHead>
                  <TableHead className="font-semibold">Âge</TableHead>
                  <TableHead className="font-semibold">Fonction</TableHead>
                  <TableHead className="font-semibold">Matière</TableHead>
                  <TableHead className="font-semibold">Séances gratuites</TableHead>
                  <TableHead className="font-semibold">Absences</TableHead>
                  <TableHead className="font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prospects.map((prospect) => {
                  const remainingSessions = 5 - prospect.freeSessionsCompleted - (prospect.absences || 0);
                  const canBeTransformed = remainingSessions <= 0;

                  return (
                    <TableRow key={prospect.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User size={18} className="text-blue-600" />
                          </div>
                          <div>
                            <p className="font-semibold">{prospect.firstName} {prospect.lastName}</p>
                            <p className="text-xs text-gray-500">{prospect.occupation === 'student' ? 'Étudiant' : 'Employé'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{prospect.age} ans</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {prospect.occupation === 'student' ? 'Étudiant' : 'Employé'}
                        </Badge>
                      </TableCell>
                      <TableCell>{prospect.subject}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant={canBeTransformed ? 'default' : 'secondary'} className={canBeTransformed ? 'bg-green-100 text-green-800' : ''}>
                            {prospect.freeSessionsCompleted}/5
                          </Badge>
                          {remainingSessions > 0 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkSession(prospect.id)}
                              className="h-7"
                            >
                              +1
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="destructive" className="bg-red-100 text-red-800">
                            {prospect.absences || 0}
                          </Badge>
                          {remainingSessions > 0 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkAbsence(prospect.id)}
                              className="h-7"
                            >
                              +1
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {canTransform ? (
                          canBeTransformed ? (
                            <Button
                              size="sm"
                              onClick={() => handleTransformClick(prospect.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <ArrowRight size={16} className="mr-1" />
                              Transformer en candidat
                            </Button>
                          ) : (
                            <Badge variant="secondary">
                              {remainingSessions} séance{remainingSessions > 1 ? 's' : ''} restante{remainingSessions > 1 ? 's' : ''}
                            </Badge>
                          )
                        ) : (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <ShieldAlert size={14} />
                            <span>Accès restreint</span>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Alert de transformation */}
      <AlertDialog open={isTransformAlertOpen} onOpenChange={setIsTransformAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <ArrowRight className="text-green-600" />
              Transformer en candidat
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir transformer ce prospect en candidat ? Cette action est irréversible.
              Le prospect aura terminé ses 5 séances gratuites et sera prêt à être inscrit à une formation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmTransform} className="bg-green-600 hover:bg-green-700">
              Confirmer la transformation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
