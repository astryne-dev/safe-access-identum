<script setup lang="ts">
import { computed, ref } from 'vue';
import { Identum, StateEnum } from '@safeaccess/identum';

type Doc = {
    label: string;
    sample: string;
    make: (
        value: string,
        state: number,
    ) => ReturnType<typeof Identum.cpf> | ReturnType<typeof Identum.ie>;
    generate?: (state: number) => string;
};

const documents: Record<string, Doc> = {
    cpf: {
        label: 'CPF',
        sample: '529.982.247-25',
        make: (v) => Identum.cpf(v),
        generate: () => Identum.generateCpf(true),
    },
    cnpj: {
        label: 'CNPJ',
        sample: '84.773.274/0001-03',
        make: (v) => Identum.cnpj(v),
        generate: () => Identum.generateCnpj(true),
    },
    cnh: {
        label: 'CNH',
        sample: '22522791508',
        make: (v) => Identum.cnh(v),
        generate: () => Identum.generateCnh(),
    },
    cep: {
        label: 'CEP',
        sample: '78000-000',
        make: (v) => Identum.cep(v),
        generate: () => Identum.generateCep(true),
    },
    cns: {
        label: 'CNS',
        sample: '100000000060018',
        make: (v) => Identum.cns(v),
        generate: () => Identum.generateCns(true),
    },
    pis: {
        label: 'PIS/PASEP',
        sample: '329.9506.158-9',
        make: (v) => Identum.pis(v),
        generate: () => Identum.generatePis(true),
    },
    ie: {
        label: 'IE (state registration)',
        sample: '343173196450',
        make: (v, s) => Identum.ie(v, s),
        generate: (s) => Identum.generateIe(s),
    },
    renavam: {
        label: 'RENAVAM',
        sample: '60390908553',
        make: (v) => Identum.renavam(v),
        generate: () => Identum.generateRenavam(),
    },
    placa: {
        label: 'Mercosul plate',
        sample: 'ABC1D23',
        make: (v) => Identum.placa(v),
        generate: () => Identum.generatePlaca(),
    },
    tituloEleitor: {
        label: 'Voter title',
        sample: '123456781295',
        make: (v) => Identum.tituloEleitor(v),
        generate: () => Identum.generateTituloEleitor(),
    },
    cartao: {
        label: 'Payment card',
        sample: '4111111111111111',
        make: (v) => Identum.cartao(v),
        generate: () => Identum.generateCartao('visa', true),
    },
    pix: {
        label: 'PIX key',
        sample: 'pix@bcb.gov.br',
        make: (v) => Identum.pix(v),
        generate: () => Identum.generatePix(),
    },
    certidao: {
        label: 'Certificate',
        sample: '00188301551987100018050000056665',
        make: (v) => Identum.certidao(v),
        generate: () => Identum.generateCertidao(),
    },
};

const states = (Object.entries(StateEnum) as [string, number][]).sort(([a], [b]) =>
    a.localeCompare(b),
);

const doc = ref('cpf');
const value = ref(documents.cpf.sample);
const state = ref<number>(StateEnum.SP);

function pick(key: string): void {
    doc.value = key;
    value.value = documents[key].sample;
}

function generate(): void {
    const g = documents[doc.value].generate;
    if (g) value.value = g(state.value);
}

const outcome = computed(() => {
    try {
        const validator = documents[doc.value].make(value.value, state.value);
        const result = validator.validate();
        const meta = result.meta
            ? Object.fromEntries(Object.entries(result.meta).filter(([, v]) => v !== null))
            : null;
        return {
            error: null,
            valid: result.valid,
            reason: result.reason,
            normalized: result.normalized,
            meta,
            format: validator.format(),
            strip: validator.strip(),
        };
    } catch (e) {
        return { error: e instanceof Error ? e.message : String(e) };
    }
});
</script>

<template>
    <div class="playground">
        <label class="field">
            <span>Document</span>
            <select :value="doc" @change="pick(($event.target as HTMLSelectElement).value)">
                <option v-for="(d, key) in documents" :key="key" :value="key">{{ d.label }}</option>
            </select>
        </label>

        <label v-if="doc === 'ie'" class="field">
            <span>State</span>
            <select v-model.number="state">
                <option v-for="[uf, code] in states" :key="uf" :value="code">{{ uf }}</option>
            </select>
        </label>

        <label class="field">
            <span>Value</span>
            <input v-model="value" type="text" spellcheck="false" autocomplete="off" />
        </label>

        <button v-if="documents[doc].generate" type="button" class="generate" @click="generate">
            Generate a valid one
        </button>

        <div v-if="outcome.error" class="result invalid">
            <strong>Exception:</strong> {{ outcome.error }}
        </div>
        <div v-else class="result" :class="outcome.valid ? 'valid' : 'invalid'">
            <p class="verdict">{{ outcome.valid ? 'Valid' : 'Invalid' }}</p>
            <dl>
                <dt>reason</dt>
                <dd>
                    <code>{{ outcome.reason ?? 'null' }}</code>
                </dd>
                <dt>normalized</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.normalized) }}</code>
                </dd>
                <dt>meta</dt>
                <dd>
                    <code>{{ outcome.meta ? JSON.stringify(outcome.meta) : 'null' }}</code>
                </dd>
                <dt>format()</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.format) }}</code>
                </dd>
                <dt>strip()</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.strip) }}</code>
                </dd>
            </dl>
        </div>
    </div>
</template>

<style scoped>
.playground {
    display: grid;
    gap: 14px;
    margin-top: 16px;
}
.field {
    display: grid;
    gap: 4px;
    font-weight: 500;
}
.field select,
.field input {
    padding: 8px 10px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 8px;
    background: var(--vp-c-bg-soft);
    color: var(--vp-c-text-1);
    font-family: var(--vp-font-family-mono);
}
.generate {
    justify-self: start;
    padding: 6px 14px;
    border-radius: 8px;
    border: 1px solid var(--vp-c-brand-1);
    color: var(--vp-c-brand-1);
    font-weight: 500;
}
.generate:hover {
    background: var(--vp-c-brand-soft);
}
.result {
    border-radius: 8px;
    padding: 12px 16px;
    border: 1px solid var(--vp-c-divider);
}
.result.valid {
    border-color: var(--vp-c-green-2);
    background: var(--vp-c-green-soft);
}
.result.invalid {
    border-color: var(--vp-c-red-2);
    background: var(--vp-c-red-soft);
}
.verdict {
    margin: 0 0 8px;
    font-weight: 600;
}
dl {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 4px 16px;
    margin: 0;
}
dt {
    font-family: var(--vp-font-family-mono);
    color: var(--vp-c-text-2);
}
dd {
    margin: 0;
    word-break: break-all;
}
</style>
