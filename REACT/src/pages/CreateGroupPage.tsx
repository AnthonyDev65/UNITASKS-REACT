import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGroups } from '@/hooks/useGroups';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import toast from 'react-hot-toast';

export const CreateGroupPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    code: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdGroup, setCreatedGroup] = useState<any>(null);

  const { createGroup } = useGroups();
  const navigate = useNavigate();

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, code: result }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.code.trim()) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }

    setIsSubmitting(true);

    try {
      const newGroup = await createGroup({
        name: formData.name.trim(),
        description: formData.description.trim(),
        code: formData.code.trim(),
      });

      setCreatedGroup(newGroup);
      setShowSuccess(true);
    } catch (error: any) {
      console.error('Error creating group:', error);
      // Error is already handled in the hook with toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCode = () => {
    if (createdGroup?.code) {
      navigator.clipboard.writeText(createdGroup.code);
      toast.success('Código copiado al portapapeles');
    }
  };

  const goToGroup = () => {
    if (createdGroup?.id) {
      navigate(`/groups/${createdGroup.id}`);
    }
  };

  if (showSuccess && createdGroup) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <Header />
        
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="card p-8 text-center fade-in">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--accent-green)] bg-opacity-10 flex items-center justify-center">
              <i className="ri-check-line text-3xl text-[var(--accent-green)]"></i>
            </div>
            
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
              ¡Grupo creado exitosamente!
            </h2>
            <p className="text-[var(--text-muted)] mb-6">
              Tu grupo "{createdGroup.name}" está listo para usar
            </p>

            {/* Group Code */}
            <div className="bg-[var(--bg-tertiary)] rounded-xl p-6 mb-6">
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">
                Código del grupo
              </h3>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl font-mono font-bold text-[var(--accent-primary)]">
                  {createdGroup.code}
                </span>
                <button
                  onClick={copyCode}
                  className="btn-icon"
                  title="Copiar código"
                >
                  <i className="ri-file-copy-line"></i>
                </button>
              </div>
              <p className="text-sm text-[var(--text-muted)] mt-2">
                Comparte este código para que otros se unan
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={goToGroup}
                className="btn-primary"
              >
                <i className="ri-team-line mr-2"></i>
                Ver grupo
              </button>
              <Link to="/groups" className="btn-secondary">
                <i className="ri-arrow-left-line mr-2"></i>
                Volver a grupos
              </Link>
            </div>
          </div>
        </div>

        <MobileNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Back Button */}
        <div className="mb-6">
          <Link 
            to="/groups" 
            className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <i className="ri-arrow-left-line"></i>
            <span>Volver a grupos</span>
          </Link>
        </div>

        {/* Form Card */}
        <div className="card p-8 fade-in">
          <div className="text-center mb-8">
            <div 
              className="w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center text-white text-2xl"
              style={{ background: 'var(--accent-gradient)' }}
            >
              <i className="ri-team-fill"></i>
            </div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
              Crear Nuevo Grupo
            </h1>
            <p className="text-[var(--text-muted)]">
              Crea un grupo de estudio para colaborar con tus compañeros
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Group Name */}
            <div className="form-group">
              <label className="form-label">
                Nombre del grupo *
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Ej: Matemáticas Avanzadas 2024"
                maxLength={100}
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
              <span className="form-hint">
                Máximo 100 caracteres
              </span>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">
                Descripción (opcional)
              </label>
              <textarea
                className="form-input form-textarea"
                placeholder="Describe el propósito del grupo, horarios, temas a tratar..."
                rows={4}
                maxLength={300}
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              ></textarea>
              <span className="form-hint">
                Máximo 300 caracteres
              </span>
            </div>

            {/* Group Code */}
            <div className="form-group">
              <label className="form-label">
                Código del grupo *
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  className="form-input flex-1"
                  placeholder="Código único de 6 caracteres"
                  maxLength={10}
                  value={formData.code}
                  onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  required
                />
                <button
                  type="button"
                  onClick={generateCode}
                  className="btn-secondary px-4"
                >
                  <i className="ri-refresh-line"></i>
                </button>
              </div>
              <span className="form-hint">
                Los miembros usarán este código para unirse al grupo
              </span>
            </div>

            {/* Info Box */}
            <div className="bg-[var(--bg-tertiary)] rounded-xl p-4">
              <div className="flex items-start gap-3">
                <i className="ri-information-line text-[var(--accent-primary)] text-xl mt-0.5"></i>
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] text-sm mb-1">
                    Consejos para tu grupo
                  </h4>
                  <ul className="text-sm text-[var(--text-muted)] space-y-1">
                    <li>• Usa un nombre descriptivo y fácil de recordar</li>
                    <li>• Incluye información del profesor en la descripción</li>
                    <li>• Comparte el código solo con compañeros de confianza</li>
                    <li>• Como presidente, podrás administrar el grupo</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !formData.name.trim() || !formData.code.trim()}
              className="btn-primary w-full py-4 text-lg font-semibold"
            >
              {isSubmitting ? (
                <>
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                  Creando grupo...
                </>
              ) : (
                <>
                  <i className="ri-add-line mr-2"></i>
                  Crear grupo
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <MobileNav />
    </div>
  );
};