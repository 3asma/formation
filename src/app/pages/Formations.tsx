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
import { BookOpen, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Formations() {
  const { formations, addFormation, updateFormation, deleteFormation } = useApp();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingFormation, setEditingFormation] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    subject: '',
    level: '',
    type: 'individual' as 'group' | 'pair' | 'individual',
    duration: '',
    totalSessions: ''
  });

  const resetForm = () => {
    setFormData({
      subject: '',
      level: '',
      type: 'individual',
      duration: '',
      totalSessions: ''
    });
  };

  const handleEdit = (formationId: string) => {
    const formation = formations.find(f => f.id === formationId);
    if (formation) {
      setFormData({
        subject: formation.subject,
        level: formation.level,
        type: formation.type,
        duration: formation.duration.toString(),
        totalSessions: formation.totalSessions.toString()
      });
      setEditingFormation(formationId);
      setIsAddDialogOpen(true);
    }
  };

  const handleDelete = (formationId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette formation ?')) {
      const success = deleteFormation(formationId);
      if (success) {
        toast.success('Formation supprimée');
      } else {
        toast.error('Impossible de supprimer : des candidats sont inscrits à cette formation');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingFormation) {
      updateFormation(editingFormation, {
        subject: formData.subject,
        level: formData.level,
        type: formData.type,
        duration: parseInt(formData.duration),
        totalSessions: parseInt(formData.totalSessions)
      });
      toast.success('Formation mise à jour');
      setEditingFormation(null);
    } else {
      addFormation({
        subject: formData.subject,
        level: formData.level,
        type: formData.type,
        duration: parseInt(formData.duration),
        totalSessions: parseInt(formData.totalSessions)
      });
      toast.success('Formation ajoutée');
    }

    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleDialogClose = (open: boolean) => {
    setIsAddDialogOpen(open);
    if (!open) {
      setEditingFormation(null);
      resetForm();
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Formations</h1>
          <p className="text-gray-500 mt-2">Gérer les formations proposées</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={handleDialogClose}>
          <DialogTrigger asChild>
            <Button>
              <BookOpen size={18} className="mr-2" />
              Nouvelle formation
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingFormation ? 'Modifier la formation' : 'Ajouter une nouvelle formation'}
              </DialogTitle>
              <DialogDescription>
                Remplissez les informations de la formation
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Matière ou Langue *</Label>
                <Input
                  id="subject"
                  placeholder="Ex: Anglais, Mathématiques"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="level">Niveau *</Label>
                <Input
                  id="level"
                  placeholder="Ex: Débutant, Intermédiaire, Avancé"
                  value={formData.level}
                  onChange={(e) => setFormData(prev => ({ ...prev, level: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type de formation *</Label>
                <Select value={formData.type} onValueChange={(value: 'group' | 'pair' | 'individual') => setFormData(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individuel</SelectItem>
                    <SelectItem value="pair">Binôme</SelectItem>
                    <SelectItem value="group">Groupe</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Durée (minutes) *</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="Ex: 60, 90, 120"
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalSessions">Nombre total de séances *</Label>
                <Input
                  id="totalSessions"
                  type="number"
                  placeholder="Ex: 20"
                  value={formData.totalSessions}
                  onChange={(e) => setFormData(prev => ({ ...prev, totalSessions: e.target.value }))}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => handleDialogClose(false)}>
                  Annuler
                </Button>
                <Button type="submit">
                  {editingFormation ? 'Modifier' : 'Enregistrer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des formations</CardTitle>
          <CardDescription>Toutes les formations disponibles</CardDescription>
        </CardHeader>
        <CardContent>
          {formations.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Aucune formation enregistrée</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Matière/Langue</TableHead>
                  <TableHead>Niveau</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Durée</TableHead>
                  <TableHead>Séances totales</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formations.map((formation) => (
                  <TableRow key={formation.id}>
                    <TableCell className="font-medium">
                      {formation.subject}
                    </TableCell>
                    <TableCell>{formation.level}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {formation.type === 'individual' && 'Individuel'}
                        {formation.type === 'pair' && 'Binôme'}
                        {formation.type === 'group' && 'Groupe'}
                      </Badge>
                    </TableCell>
                    <TableCell>{formation.duration} min</TableCell>
                    <TableCell>
                      <Badge>{formation.totalSessions} séances</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(formation.id)}
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(formation.id)}
                        >
                          <Trash2 size={16} />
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
    </div>
  );
}
