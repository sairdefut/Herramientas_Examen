package com.examen.backend.service;

import com.examen.backend.model.Cliente;
import com.examen.backend.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public List<Cliente> findAll() {
        return clienteRepository.findAll();
    }

    public Cliente findById(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
    }

    public Cliente save(Cliente cliente) {
        if (clienteRepository.existsByCedula(cliente.getCedula())) {
            throw new IllegalArgumentException("La cédula ya está registrada");
        }
        if (clienteRepository.existsByCorreo(cliente.getCorreo())) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }
        return clienteRepository.save(cliente);
    }

    public Cliente update(Long id, Cliente cliente) {
        Cliente existingCliente = findById(id);

        if (!existingCliente.getCedula().equals(cliente.getCedula()) &&
                clienteRepository.existsByCedula(cliente.getCedula())) {
            throw new IllegalArgumentException("La cédula ya está registrada");
        }

        if (!existingCliente.getCorreo().equals(cliente.getCorreo()) &&
                clienteRepository.existsByCorreo(cliente.getCorreo())) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }

        existingCliente.setNombre(cliente.getNombre());
        existingCliente.setCedula(cliente.getCedula());
        existingCliente.setCorreo(cliente.getCorreo());
        existingCliente.setEstado(cliente.getEstado());

        return clienteRepository.save(existingCliente);
    }

    public void delete(Long id) {
        if (!clienteRepository.existsById(id)) {
            throw new RuntimeException("Cliente no encontrado");
        }
        clienteRepository.deleteById(id);
    }
}
