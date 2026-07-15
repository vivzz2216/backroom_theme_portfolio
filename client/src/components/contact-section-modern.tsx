import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactFormSchema, type ContactFormData } from '@shared/schema';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Mail, Phone, MapPin, Github, Linkedin, Twitter } from 'lucide-react';

const SOCIALS = [
  { icon: Github, href: 'https://github.com/vivzz2216', label: 'GitHub', rot: '-rotate-2' },
  { icon: Linkedin, href: 'https://www.linkedin.com/in/vivek-pillai2216/', label: 'LinkedIn', rot: 'rotate-3' },
  { icon: Twitter, href: 'https://twitter.com/vivekpillai', label: 'Twitter', rot: '-rotate-1' },
];

export default function ContactSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.08 });
  const { toast } = useToast();

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const mutation = useMutation({
    mutationFn: (data: ContactFormData) => apiRequest('POST', '/api/contact', data),
    onSuccess: () => {
      toast({ title: 'Message sent successfully!', description: "I'll get back to you shortly." });
      form.reset();
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to send message. Please try again.', variant: 'destructive' });
    },
  });

  const onSubmit = (data: ContactFormData) => mutation.mutate(data);

  return (
    <section ref={ref} id="contact" className="py-24 relative overflow-hidden min-h-screen flex flex-col justify-center border-t-2 border-yellow-900/40">
      
      <div className="max-w-[1200px] w-full mx-auto px-6 relative z-20">
        
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <h2 className="font-heading font-black text-5xl sm:text-6xl text-white/90 mb-4 tracking-tight drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
            Leave a <span className="text-yellow-500 font-handwriting text-7xl font-normal drop-shadow-none">Message</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto font-medium bg-black/40 p-2 rounded-lg backdrop-blur-md">
            Have a question or want to work together? Send me a message below.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-12 items-center">
          
          {/* Left panel - Other Notes */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isVisible ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-2 flex flex-col gap-6 relative"
          >
            {/* Small Contact Sticky Note */}
            <div className="bg-[#fcf3b8] p-6 shadow-[2px_4px_10px_rgba(0,0,0,0.5)] transform -rotate-2 relative max-w-xs mx-auto w-full group hover:rotate-0 transition-transform duration-300">
              {/* Duct tape */}
              <div className="w-16 h-6 bg-white/40 absolute -top-3 left-1/2 -translate-x-1/2 -rotate-3 backdrop-blur-sm border border-black/10 shadow-sm" />
              
              <h3 className="font-handwriting text-2xl text-black/80 font-bold mb-4 underline decoration-wavy decoration-black/30">Find Me:</h3>
              <div className="space-y-4 font-handwriting text-xl text-black/80 font-bold">
                <a href="mailto:pillaivivek16@gmail.com" className="flex items-center gap-3 hover:text-red-700 transition-colors">
                  <Mail className="w-5 h-5 stroke-[2.5]" />
                  <span>pillaivivek16@gmail.com</span>
                </a>
                <a href="tel:+917249292743" className="flex items-center gap-3 hover:text-red-700 transition-colors">
                  <Phone className="w-5 h-5 stroke-[2.5]" />
                  <span>+91 7249292743</span>
                </a>
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 stroke-[2.5]" />
                  <span>Mumbai, India</span>
                </div>
              </div>
            </div>

            {/* Social Links Polaroid/Note */}
            <div className="bg-[#f0f4f8] p-4 shadow-[2px_4px_10px_rgba(0,0,0,0.5)] transform rotate-3 relative max-w-xs mx-auto w-full mt-4 group hover:-rotate-1 transition-transform duration-300">
              {/* Thumbtack */}
              <div className="w-4 h-4 rounded-full bg-red-600 absolute top-3 left-1/2 -translate-x-1/2 shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),_2px_2px_4px_rgba(0,0,0,0.5)] z-10" />
              
              <p className="font-handwriting text-xl text-center text-black/80 font-bold mb-4 mt-2">Socials:</p>
              <div className="flex justify-center gap-4">
                {SOCIALS.map(({ icon: Icon, href, label, rot }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={label}
                    className={`bg-white p-3 shadow-md border border-gray-200 transform ${rot} hover:scale-110 hover:-translate-y-2 transition-all duration-300 hover:shadow-xl hover:z-10`}
                  >
                    <Icon className="w-8 h-8 text-black/70 stroke-[1.5]" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right panel - Main Form Sticky Note */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, rotate: -5 }}
            animate={isVisible ? { opacity: 1, scale: 1, rotate: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-3"
          >
            <div className="bg-[#fdf6b0] p-8 md:p-12 shadow-[4px_8px_20px_rgba(0,0,0,0.6)] relative">
              {/* Thumbtack */}
              <div className="w-5 h-5 rounded-full bg-red-600 absolute top-4 left-1/2 -translate-x-1/2 shadow-[inset_-2px_-2px_6px_rgba(0,0,0,0.4),_3px_4px_6px_rgba(0,0,0,0.6)] z-10" />
              {/* Corner fold effect */}
              <div className="absolute bottom-0 right-0 w-12 h-12 bg-gradient-to-tl from-transparent to-[#e8dd90] shadow-[-2px_-2px_4px_rgba(0,0,0,0.1)] rounded-tl-xl" />

              <h3 className="font-handwriting font-bold text-3xl text-black/80 mb-6 text-center underline decoration-wavy decoration-black/20">Write a Message:</h3>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 font-handwriting text-2xl text-black/80 font-bold">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="relative">
                    <label className="block mb-1">Name:</label>
                    <input
                      {...form.register('name')}
                      className="w-full bg-transparent border-b-2 border-black/20 text-black/90 focus:outline-none focus:border-red-600 transition-colors placeholder:text-black/30 placeholder:font-handwriting py-1"
                      placeholder="Who are you?"
                    />
                    {form.formState.errors.name && (
                      <p className="text-red-600 text-lg mt-1">{form.formState.errors.name.message}</p>
                    )}
                  </div>
                  <div className="relative">
                    <label className="block mb-1">Email:</label>
                    <input
                      {...form.register('email')}
                      type="email"
                      className="w-full bg-transparent border-b-2 border-black/20 text-black/90 focus:outline-none focus:border-red-600 transition-colors placeholder:text-black/30 placeholder:font-handwriting py-1"
                      placeholder="Where can I reach you?"
                    />
                    {form.formState.errors.email && (
                      <p className="text-red-600 text-lg mt-1">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <label className="block mb-1">Subject:</label>
                  <input
                    {...form.register('subject')}
                    className="w-full bg-transparent border-b-2 border-black/20 text-black/90 focus:outline-none focus:border-red-600 transition-colors placeholder:text-black/30 placeholder:font-handwriting py-1"
                    placeholder="What's this about?"
                  />
                  {form.formState.errors.subject && (
                    <p className="text-red-600 text-lg mt-1">{form.formState.errors.subject.message}</p>
                  )}
                </div>

                <div className="relative">
                  <label className="block mb-1">Message:</label>
                  <textarea
                    {...form.register('message')}
                    rows={4}
                    className="w-full bg-transparent border-b-2 border-l-2 border-black/10 text-black/90 focus:outline-none focus:border-red-600 transition-colors placeholder:text-black/30 placeholder:font-handwriting p-2 resize-none rounded-bl-xl bg-[repeating-linear-gradient(transparent,transparent_31px,rgba(0,0,0,0.1)_31px,rgba(0,0,0,0.1)_32px)] leading-[32px] pt-[2px]"
                  />
                  {form.formState.errors.message && (
                    <p className="text-red-600 text-lg mt-1">{form.formState.errors.message.message}</p>
                  )}
                </div>

                <div className="pt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="group flex items-center justify-center relative overflow-visible disabled:opacity-50"
                  >
                    {/* Red Stamp effect button */}
                    <div className="border-4 border-red-700/80 text-red-700/90 font-black text-4xl uppercase tracking-tighter px-4 py-2 transform -rotate-3 group-hover:rotate-0 group-hover:scale-105 transition-all duration-300 mix-blend-multiply" style={{ textShadow: '1px 1px 0px rgba(255,255,255,0.5)' }}>
                      {mutation.isPending ? 'Sending...' : 'Send Message'}
                    </div>
                  </button>
                </div>
              </form>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}